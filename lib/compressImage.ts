import {
  VENDORED_ENCODER_URL,
  compressSource,
  encodePalettePng,
  type CanvasBackend,
  type CompressResult,
  type CompressSettings,
  type VendoredEncoder,
} from "./compressCore"

export type { CompressResult, CropRect } from "./compressCore"

export interface CompressOptions extends CompressSettings {
  onProgress?: (progress: number) => void
  signal?: AbortSignal
}

interface LoadedImage {
  image: HTMLImageElement
  width: number
  height: number
  release: () => void
}

export const UNREADABLE_IMAGE_MESSAGE =
  "This file can't be opened as an image. It may be damaged or saved with the wrong extension."

async function loadImage(file: Blob): Promise<LoadedImage> {
  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url
  try {
    await image.decode()
  } catch {
    URL.revokeObjectURL(url)
    throw new Error(UNREADABLE_IMAGE_MESSAGE)
  }
  return {
    image,
    width: image.naturalWidth,
    height: image.naturalHeight,
    release: () => {
      image.src = ""
      URL.revokeObjectURL(url)
    },
  }
}

export async function readImageSize(file: Blob): Promise<{ width: number; height: number } | null> {
  try {
    const loaded = await loadImage(file)
    loaded.release()
    return { width: loaded.width, height: loaded.height }
  } catch {
    return null
  }
}

type WorkerReply = { progress?: number; result?: CompressResult; error?: string; unsupported?: boolean }

/** Resolves to null when this browser can't do the work in a worker. */
function compressInWorker(
  file: File,
  settings: CompressSettings,
  report: (progress: number) => void,
  signal?: AbortSignal
): Promise<CompressResult | null> {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return Promise.resolve(null)
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./compress.worker.ts", import.meta.url))
    const settle = (run: () => void) => {
      worker.terminate()
      signal?.removeEventListener("abort", onAbort)
      run()
    }
    const onAbort = () => settle(() => reject(new Error("Aborted")))
    signal?.addEventListener("abort", onAbort, { once: true })
    worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
      if (data.progress !== undefined) report(data.progress)
      else if (data.unsupported) settle(() => resolve(null))
      else if (data.result) settle(() => resolve(data.result!))
      else settle(() => reject(new Error(data.error || "Failed to compress image. Please try again.")))
    }
    worker.onerror = () => settle(() => resolve(null))
    worker.postMessage({ file, settings })
  })
}

let vendoredEncoder: Promise<VendoredEncoder> | null = null
function loadVendoredEncoder(): Promise<VendoredEncoder> {
  if (!vendoredEncoder) {
    vendoredEncoder = new Promise<VendoredEncoder>((resolve, reject) => {
      const script = document.createElement("script")
      script.src = VENDORED_ENCODER_URL
      script.onload = () => resolve((window as unknown as { imageCompression: VendoredEncoder }).imageCompression)
      script.onerror = () => {
        vendoredEncoder = null
        reject(new Error("The PNG encoder could not be loaded. Check your connection and try again."))
      }
      document.head.appendChild(script)
    })
  }
  return vendoredEncoder
}

function createMainThreadBackend(signal?: AbortSignal): CanvasBackend {
  return {
    createCanvas: (width, height) => {
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      return canvas
    },
    encode: (canvas, type, quality) =>
      new Promise((resolve) => (canvas as HTMLCanvasElement).toBlob(resolve, type, quality)),
    encodePng: async (canvas, colors) => {
      const encoder = await loadVendoredEncoder()
      // Quantizing blocks the page, so let the progress bar paint first.
      await new Promise((resolve) => setTimeout(resolve, 0))
      return encodePalettePng(encoder, canvas, colors)
    },
    throwIfAborted: () => {
      if (signal?.aborted) throw new Error("Aborted")
    },
  }
}

export async function compressImage(file: File, options: CompressOptions): Promise<CompressResult> {
  const { onProgress, signal, ...settings } = options
  let highest = 0
  const report = (progress: number) => {
    if (progress <= highest) return
    highest = progress
    onProgress?.(Math.round(progress))
  }

  report(2)
  const alreadyFits = file.size <= settings.targetKB * 1024
  const keepsFormat = !settings.outputType || settings.outputType === file.type
  if (!(alreadyFits && keepsFormat && !settings.outputSize)) {
    const result = await compressInWorker(file, settings, report, signal)
    if (result) {
      report(100)
      return result
    }
  }

  const loaded = await loadImage(file)
  try {
    const { width, height } = loaded
    const result =
      alreadyFits && keepsFormat && !settings.outputSize
        ? { blob: file, width, height, originalWidth: width, originalHeight: height, flattened: false }
        : await compressSource(loaded, file.type, settings, createMainThreadBackend(signal), report)
    report(100)
    return result
  } finally {
    loaded.release()
  }
}

const EXTENSIONS: Record<string, string> = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" }

/** Keeps the user's own extension spelling (.jpeg, .JPG) when the format did not change. */
export function getOutputExtension(file: File, blob: Blob): string {
  const current = file.name.match(/\.[^/.]+$/)?.[0]
  if (current && blob.type === file.type) return current
  return EXTENSIONS[blob.type] ?? current ?? ".jpg"
}
