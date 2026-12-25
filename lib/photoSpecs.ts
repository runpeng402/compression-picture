/**
 * U.S. visa digital image rules, checked 2026-12-25:
 * https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html
 * https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/photo-composition-template.html
 */
export const US_VISA_PHOTO = {
  sourceUrl:
    "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/digital-image-requirements.html",
  minSide: 600,
  maxSide: 1200,
  /** The rule says 240 kB; counting 1 kB as 1,000 bytes satisfies both definitions. */
  maxBytes: 240_000,
  maxCompressionRatio: 20,
  sideOptions: [600, 900, 1200],
  // 230 KB (1 KB = 1,024 bytes) stays under maxBytes and still allows a 20:1 ratio at 1200 × 1200.
  defaultTargetKB: 230,
} as const

/** Smallest file that keeps the compression ratio of a 24-bit image within the limit. */
export function getMinBytesForRatio(side: number, maxRatio: number): number {
  return Math.ceil((side * side * 3) / maxRatio)
}

export interface PhotoCheck {
  label: string
  passed: boolean
}

export function checkUsVisaPhoto(photo: { width: number; height: number; bytes: number; type: string }): PhotoCheck[] {
  const { width, height, bytes, type } = photo
  const ratio = (width * height * 3) / bytes
  return [
    {
      label: `Square, ${width} × ${height} px (600 to 1200 px allowed)`,
      passed: width === height && width >= US_VISA_PHOTO.minSide && width <= US_VISA_PHOTO.maxSide,
    },
    { label: "JPEG file", passed: type === "image/jpeg" },
    { label: `${Math.ceil(bytes / 1000)} kB (240 kB or less)`, passed: bytes <= US_VISA_PHOTO.maxBytes },
    {
      label: `Compression ratio ${ratio.toFixed(1)}:1 (20:1 or less)`,
      passed: ratio <= US_VISA_PHOTO.maxCompressionRatio,
    },
  ]
}
