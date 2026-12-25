export type OutputType = "image/jpeg" | "image/png" | "image/webp"

export interface CropRect {
  x: number
  y: number
  width: number
  height: number
}

export interface CompressSettings {
  targetKB: number
  /** Defaults to the source format. */
  outputType?: OutputType
  /** Source-pixel area to keep. Requires `outputSize`. */
  crop?: CropRect
  /** Exact output dimensions. When set, only quality is adjusted to reach the target. */
  outputSize?: { width: number; height: number }
  /** Raise quality past the usual ceiling if the file would end up smaller than this. */
  minBytes?: number
}

export interface CompressResult {
  blob: Blob
  originalWidth: number
  originalHeight: number
  width: number
  height: number
  /** True when transparent pixels were filled with white. */
  flattened: boolean
}

type AnyCanvas = HTMLCanvasElement | OffscreenCanvas
type AnyContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

export interface Source {
  image: CanvasImageSource
  width: number
  height: number
}

/** Canvas operations that differ between a worker and the main thread. */
export interface CanvasBackend {
  createCanvas(width: number, height: number): AnyCanvas
  /** Resolves to null when the canvas is too large for the browser. */
  encode(canvas: AnyCanvas, type: OutputType, quality: number): Promise<Blob | null>
  encodePng(canvas: AnyCanvas, colors: number): Promise<Blob>
  throwIfAborted(): void
}

const MIN_LONG_SIDE = 64 // below this the image is no longer usable
const FALLBACK_LONG_SIDE = 4096
const MOBILE_PIXEL_AREA_LIMIT = 16_000_000
const DESKTOP_MAX_LONG_SIDE = 16384
const MAX_QUALITY = 0.96

class CanvasLimitError extends Error {}

function get2d(canvas: AnyCanvas): AnyContext {
  const context = canvas.getContext("2d") as AnyContext | null
  if (!context) throw new CanvasLimitError("Canvas is not available")
  return context
}

// Keep large canvases from crashing mobile tabs while leaving desktop originals intact.
function getSafeLongSide(width: number, height: number): number {
  const longSide = Math.max(width, height)
  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent)
  if (!isMobile) return Math.min(longSide, DESKTOP_MAX_LONG_SIDE)
  const areaScale = Math.min(1, Math.sqrt(MOBILE_PIXEL_AREA_LIMIT / (width * height)))
  return Math.min(Math.floor(longSide * areaScale), FALLBACK_LONG_SIDE)
}

// Resolution ceiling per target size. Large targets keep the original resolution.
function getLongSideCeiling(targetKB: number, safeLongSide: number): number {
  if (targetKB >= 2048) return safeLongSide
  if (targetKB >= 500) return Math.min(safeLongSide, 4096)
  if (targetKB >= 100) return Math.min(safeLongSide, 2560)
  if (targetKB >= 50) return Math.min(safeLongSide, 1600)
  return Math.min(safeLongSide, 1200)
}

function createCanvas(backend: CanvasBackend, width: number, height: number, opaque: boolean): [AnyCanvas, AnyContext] {
  const canvas = backend.createCanvas(width, height)
  const context = get2d(canvas)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = "high"
  if (opaque) {
    context.fillStyle = "#ffffff"
    context.fillRect(0, 0, width, height)
  }
  return [canvas, context]
}

function freeCanvas(canvas: AnyCanvas | null) {
  if (canvas) canvas.width = canvas.height = 0
}

// Halves repeatedly before the final draw: one large downscale step looks jagged in browsers without mipmapped scaling.
function drawScaled(
  backend: CanvasBackend,
  source: CanvasImageSource,
  crop: CropRect,
  width: number,
  height: number,
  opaque: boolean
): AnyCanvas {
  let current = source
  let area = crop
  let intermediate: AnyCanvas | null = null
  while (area.width >= width * 4 && area.height >= height * 4) {
    const halfWidth = Math.round(area.width / 2)
    const halfHeight = Math.round(area.height / 2)
    const [half, context] = createCanvas(backend, halfWidth, halfHeight, opaque)
    context.drawImage(current, area.x, area.y, area.width, area.height, 0, 0, halfWidth, halfHeight)
    freeCanvas(intermediate)
    current = intermediate = half
    area = { x: 0, y: 0, width: halfWidth, height: halfHeight }
  }
  const [canvas, context] = createCanvas(backend, width, height, opaque)
  context.drawImage(current, area.x, area.y, area.width, area.height, 0, 0, width, height)
  freeCanvas(intermediate)
  return canvas
}

async function encode(backend: CanvasBackend, canvas: AnyCanvas, type: OutputType, quality: number): Promise<Blob> {
  const blob = await backend.encode(canvas, type, quality)
  if (!blob) throw new CanvasLimitError("The browser could not encode this image")
  return blob
}

// Safari decodes WebP but silently returns PNG when asked to encode it.
async function canEncodeWebp(backend: CanvasBackend): Promise<boolean> {
  const [canvas] = createCanvas(backend, 1, 1, true)
  return (await encode(backend, canvas, "image/webp", 0.8)).type === "image/webp"
}

function hasTransparency(backend: CanvasBackend, source: Source, crop: CropRect): boolean {
  const scale = Math.min(1, 256 / Math.max(crop.width, crop.height))
  const canvas = drawScaled(
    backend,
    source.image,
    crop,
    Math.max(1, Math.round(crop.width * scale)),
    Math.max(1, Math.round(crop.height * scale)),
    false
  )
  const { data } = get2d(canvas).getImageData(0, 0, canvas.width, canvas.height)
  freeCanvas(canvas)
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 250) return true
  }
  return false
}

interface Candidate {
  blob: Blob
  width: number
  height: number
}

/** Remembers the output with the most pixels, then the most data, that fits. Upload forms reject anything over the limit. */
class Attempts {
  best: Candidate | null = null
  smallest = Infinity

  constructor(readonly targetBytes: number) {}

  add(candidate: Candidate) {
    this.smallest = Math.min(this.smallest, candidate.blob.size)
    if (candidate.blob.size > this.targetBytes) return
    const extraPixels = this.best ? candidate.width * candidate.height - this.best.width * this.best.height : 1
    if (extraPixels > 0 || (extraPixels === 0 && candidate.blob.size > this.best!.blob.size)) this.best = candidate
  }
}

interface QualityRange {
  floor: number
  start: number
  ceiling: number
  rounds: number
}

/** Finds the highest quality that fits. Returns the size measured at the lowest quality tried. */
async function searchQuality(
  backend: CanvasBackend,
  canvas: AnyCanvas,
  type: OutputType,
  range: QualityRange,
  attempts: Attempts,
  onRound: () => void
): Promise<number> {
  const { targetBytes } = attempts
  let low: { quality: number; size: number } | null = null
  let high: { quality: number; size: number } | null = null
  let quality = range.start
  let lowestQualitySize = Infinity

  for (let round = 0; round < range.rounds; round++) {
    backend.throwIfAborted()
    const blob = await encode(backend, canvas, type, quality)
    onRound()
    attempts.add({ blob, width: canvas.width, height: canvas.height })
    lowestQualitySize = Math.min(lowestQualitySize, blob.size)

    if (blob.size <= targetBytes) {
      if (blob.size >= targetBytes * 0.95 || quality >= range.ceiling) break
      low = { quality, size: blob.size }
    } else {
      if (quality <= range.floor) break
      high = { quality, size: blob.size }
    }

    if (low && high) {
      if (high.quality - low.quality < 0.01) break
      const position =
        (Math.log(targetBytes * 0.975) - Math.log(low.size)) / (Math.log(high.size) - Math.log(low.size))
      quality = low.quality + (high.quality - low.quality) * Math.min(0.85, Math.max(0.15, position))
    } else if (low) {
      quality = low.size < targetBytes / 2 ? range.ceiling : (low.quality + range.ceiling) / 2
      if (range.ceiling - quality < 0.02) quality = range.ceiling
    } else if (high) {
      quality = high.size > targetBytes * 2 ? range.floor : (high.quality + range.floor) / 2
      if (quality - range.floor < 0.03) quality = range.floor
    }
  }
  return lowestQualitySize
}

type RenderAt = (longSide: number) => AnyCanvas

async function compressLossy(
  backend: CanvasBackend,
  renderAt: RenderAt,
  type: OutputType,
  ceiling: number,
  targetKB: number,
  attempts: Attempts,
  report: (progress: number) => void
) {
  const { targetBytes } = attempts
  let progress = 10
  const step = (amount: number, limit: number) => () => report((progress = Math.min(limit, progress + amount)))

  const fullSize = renderAt(ceiling)
  const sizeAtFloor = await searchQuality(
    backend,
    fullSize,
    type,
    {
      floor: targetKB >= 500 ? 0.35 : 0.2,
      start: targetKB >= 1024 ? 0.88 : targetKB >= 200 ? 0.78 : 0.6,
      ceiling: MAX_QUALITY,
      rounds: 8,
    },
    attempts,
    step(8, 65)
  )
  freeCanvas(fullSize)
  if (attempts.best) return

  // Even the lowest quality is too large, so reduce the dimensions and spend the budget on quality instead.
  progress = 65
  report(progress)
  const baseQuality = targetKB >= 500 ? 0.55 : 0.4
  const sizeExponent = 1.7
  let longSide = ceiling
  let size = sizeAtFloor * 1.4
  for (let round = 0; round < 12; round++) {
    backend.throwIfAborted()
    const scale = Math.pow((targetBytes * 0.9) / size, 1 / sizeExponent)
    const next = Math.max(MIN_LONG_SIDE, Math.min(ceiling, Math.floor(longSide * Math.min(1.5, scale))))
    if (next === longSide && round > 0) break
    longSide = next
    const canvas = renderAt(longSide)
    const blob = await encode(backend, canvas, type, baseQuality)
    step(4, 90)()
    attempts.add({ blob, width: canvas.width, height: canvas.height })
    size = blob.size
    if (size <= targetBytes && size >= targetBytes * 0.75) {
      await searchQuality(
        backend,
        canvas,
        type,
        { floor: baseQuality, start: Math.min(0.92, baseQuality + 0.1), ceiling: 0.92, rounds: 4 },
        attempts,
        step(2, 92)
      )
      freeCanvas(canvas)
      return
    }
    freeCanvas(canvas)
    if (size > targetBytes && longSide <= MIN_LONG_SIDE) return
  }
}

async function compressPng(
  backend: CanvasBackend,
  renderAt: RenderAt,
  ceiling: number,
  attempts: Attempts,
  report: (progress: number) => void
) {
  const { targetBytes } = attempts
  let progress = 10
  const encodeAt = async (longSide: number, colors: number): Promise<number> => {
    backend.throwIfAborted()
    const canvas = renderAt(longSide)
    try {
      const blob = await backend.encodePng(canvas, colors)
      attempts.add({ blob, width: canvas.width, height: canvas.height })
      report((progress = Math.min(92, progress + 10)))
      return blob.size
    } finally {
      freeCanvas(canvas)
    }
  }

  // Full-resolution PNG encodes are slow, so small probes predict which ones have a chance of fitting.
  const probeSide = Math.min(ceiling, 480)
  const probe256 = await encodeAt(probeSide, 256)
  if (probeSide === ceiling && probe256 <= targetBytes) return
  const probe64 = await encodeAt(probeSide, 64)
  if (probeSide === ceiling && probe64 <= targetBytes) return
  const saving64 = probe64 / probe256

  let longSide = probeSide
  let size = probe64
  // Flat graphics come out far smaller than the probe suggests, hence the generous margin.
  if (probeSide < ceiling && probe64 * (ceiling / probeSide) ** 2 <= targetBytes * 2.5) {
    longSide = ceiling
    const full256 = await encodeAt(ceiling, 256)
    if (full256 <= targetBytes) return
    if (full256 * Math.sqrt(saving64) <= targetBytes && (await encodeAt(ceiling, 128)) <= targetBytes) return
    size = full256 * saving64
    if (size <= targetBytes * 1.1) {
      size = await encodeAt(ceiling, 64)
      if (size <= targetBytes) return
    }
  }

  // Fewer colors leave room for more pixels, which matters more for readability at small targets.
  for (let round = 0; round < 12; round++) {
    const scale = Math.sqrt((targetBytes * 0.93) / size)
    const next = Math.max(MIN_LONG_SIDE, Math.min(ceiling, Math.floor(longSide * scale)))
    if (next === longSide && round > 0) return
    longSide = next
    size = await encodeAt(longSide, 64)
    if (size <= targetBytes && (size >= targetBytes * 0.85 || longSide >= ceiling)) return
    if (size > targetBytes && longSide <= MIN_LONG_SIDE) return
    if (round >= 5 && attempts.best) return
  }
}

function tooSmallError(options: CompressSettings, type: OutputType, smallestBytes: number): Error {
  const { targetKB, outputSize } = options
  const smallestKB = Math.ceil(smallestBytes / 1024)
  if (outputSize) {
    return new Error(
      `This photo can't be ${targetKB} KB at ${outputSize.width}×${outputSize.height} px. Choose a smaller pixel size or a target of at least ${smallestKB} KB.`
    )
  }
  const jpgTip = type === "image/png" ? ", or switch the output format to JPG" : ""
  return new Error(
    `This image can't be compressed to ${targetKB} KB without losing too much detail. Try a target of at least ${smallestKB} KB${jpgTip}.`
  )
}

/** Searches quality and dimensions, starting from one decoded source, until the output is at or under the target. */
export async function compressSource(
  source: Source,
  sourceType: string,
  settings: CompressSettings,
  backend: CanvasBackend,
  report: (progress: number) => void
): Promise<CompressResult> {
  const { targetKB, outputSize, minBytes = 0 } = settings
  const attempts = new Attempts(targetKB * 1024)
  let type = settings.outputType ?? (sourceType as OutputType)

  const crop = settings.crop ?? { x: 0, y: 0, width: source.width, height: source.height }
  const transparent = sourceType !== "image/jpeg" && hasTransparency(backend, source, crop)
  if (type === "image/webp" && !(await canEncodeWebp(backend))) type = transparent ? "image/png" : "image/jpeg"
  const opaque = type === "image/jpeg"

  if (outputSize) {
    const canvas = drawScaled(backend, source.image, crop, outputSize.width, outputSize.height, opaque)
    const range = { floor: 0.3, start: 0.9, ceiling: MAX_QUALITY, rounds: 9 }
    let progress = 10
    const onRound = () => report((progress = Math.min(92, progress + 9)))
    await searchQuality(backend, canvas, type, range, attempts, onRound)
    if (attempts.best && attempts.best.blob.size < minBytes) {
      const extra = { floor: MAX_QUALITY, start: 1, ceiling: 1, rounds: 6 }
      await searchQuality(backend, canvas, type, extra, attempts, onRound)
    }
    freeCanvas(canvas)
  } else {
    const renderAt: RenderAt = (longSide) => {
      const scale = longSide / Math.max(source.width, source.height)
      return drawScaled(
        backend,
        source.image,
        crop,
        Math.max(1, Math.round(source.width * scale)),
        Math.max(1, Math.round(source.height * scale)),
        opaque
      )
    }
    const run = (ceiling: number) =>
      type === "image/png"
        ? compressPng(backend, renderAt, ceiling, attempts, report)
        : compressLossy(backend, renderAt, type, ceiling, targetKB, attempts, report)

    const ceiling = getLongSideCeiling(targetKB, getSafeLongSide(source.width, source.height))
    try {
      await run(ceiling)
    } catch (error) {
      if (!(error instanceof CanvasLimitError) || ceiling <= FALLBACK_LONG_SIDE) throw error
      await run(FALLBACK_LONG_SIDE)
    }
  }

  backend.throwIfAborted()
  if (!attempts.best) throw tooSmallError(settings, type, attempts.smallest)
  return {
    ...attempts.best,
    originalWidth: source.width,
    originalHeight: source.height,
    flattened: transparent && opaque,
  }
}

/** Matches the `canvasToFile` signature of the vendored browser-image-compression build, which contains the PNG quantizer. */
export interface VendoredEncoder {
  canvasToFile(canvas: AnyCanvas, type: string, name: string, lastModified: number, quality: number): Promise<Blob>
}

export const VENDORED_ENCODER_URL = "/vendor/browser-image-compression-2.0.2.js"

export function encodePalettePng(encoder: VendoredEncoder, canvas: AnyCanvas, colors: number): Promise<Blob> {
  // canvasToFile turns its quality argument into 4096 * quality palette colors.
  return encoder.canvasToFile(canvas, "image/png", "image.png", 0, colors / 4096)
}
