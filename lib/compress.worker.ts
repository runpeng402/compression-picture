import {
  VENDORED_ENCODER_URL,
  compressSource,
  encodePalettePng,
  type CanvasBackend,
  type CompressSettings,
  type VendoredEncoder,
} from "./compressCore"

const scope = self as unknown as {
  onmessage: (event: MessageEvent<{ file: File; settings: CompressSettings }>) => void
  postMessage(message: unknown): void
  importScripts(url: string): void
  imageCompression?: VendoredEncoder
}

const backend: CanvasBackend = {
  createCanvas: (width, height) => new OffscreenCanvas(width, height),
  encode: (canvas, type, quality) =>
    (canvas as OffscreenCanvas).convertToBlob({ type, quality }).catch(() => null),
  encodePng: async (canvas, colors) => {
    if (!scope.imageCompression) scope.importScripts(new URL(VENDORED_ENCODER_URL, self.location.origin).href)
    return encodePalettePng(scope.imageCompression!, canvas, colors)
  },
  // The page cancels a job by terminating this worker.
  throwIfAborted: () => {},
}

scope.onmessage = async ({ data: { file, settings } }) => {
  let bitmap: ImageBitmap
  try {
    if (!new OffscreenCanvas(1, 1).getContext("2d")) throw new Error("No 2D context")
    // Browsers that don't know "from-image" throw here instead of silently ignoring EXIF rotation.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch {
    scope.postMessage({ unsupported: true })
    return
  }
  try {
    const source = { image: bitmap, width: bitmap.width, height: bitmap.height }
    const result = await compressSource(source, file.type, settings, backend, (progress) =>
      scope.postMessage({ progress })
    )
    scope.postMessage({ result })
  } catch (error) {
    scope.postMessage({ error: error instanceof Error ? error.message : String(error) })
  }
}
