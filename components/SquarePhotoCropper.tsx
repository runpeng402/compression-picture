"use client"

import React, { useRef } from "react"
import type { CropRect } from "@/lib/compressImage"

/** Crop center as a fraction of the image, plus zoom relative to the largest possible square. */
export interface SquareCrop {
  centerX: number
  centerY: number
  zoom: number
}

export const DEFAULT_SQUARE_CROP: SquareCrop = { centerX: 0.5, centerY: 0.5, zoom: 1 }

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/** Highest zoom that still has at least one source pixel per output pixel. */
export function getMaxZoom(width: number, height: number, outputSide: number): number {
  return Math.max(1, Math.min(width, height) / outputSide)
}

export function getSquareCropRect(width: number, height: number, crop: SquareCrop, outputSide: number): CropRect {
  const side = Math.min(width, height) / clamp(crop.zoom, 1, getMaxZoom(width, height, outputSide))
  return {
    x: clamp(crop.centerX * width - side / 2, 0, width - side),
    y: clamp(crop.centerY * height - side / 2, 0, height - side),
    width: side,
    height: side,
  }
}

interface SquarePhotoCropperProps {
  src: string
  imageWidth: number
  imageHeight: number
  outputSide: number
  crop: SquareCrop
  onChange: (crop: SquareCrop) => void
  disabled?: boolean
}

export default function SquarePhotoCropper({
  src,
  imageWidth,
  imageHeight,
  outputSide,
  crop,
  onChange,
  disabled = false,
}: SquarePhotoCropperProps) {
  const frameRef = useRef<HTMLDivElement | null>(null)
  const dragRef = useRef<{ pointerId: number; x: number; y: number; rect: CropRect } | null>(null)
  const maxZoom = getMaxZoom(imageWidth, imageHeight, outputSide)
  const rect = getSquareCropRect(imageWidth, imageHeight, crop, outputSide)
  const canZoom = maxZoom > 1.01

  const moveTo = (x: number, y: number) => {
    const side = rect.width
    onChange({
      zoom: clamp(crop.zoom, 1, maxZoom),
      centerX: (clamp(x, 0, imageWidth - side) + side / 2) / imageWidth,
      centerY: (clamp(y, 0, imageHeight - side) + side / 2) / imageHeight,
    })
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || dragRef.current) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, rect }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId || !frameRef.current) return
    const sourcePerScreenPixel = rect.width / frameRef.current.clientWidth
    moveTo(
      drag.rect.x - (event.clientX - drag.x) * sourcePerScreenPixel,
      drag.rect.y - (event.clientY - drag.y) * sourcePerScreenPixel
    )
  }

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const step = rect.width * 0.02
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    moveTo(rect.x + move[0], rect.y + move[1])
  }

  return (
    <div className="w-full max-w-[320px] mx-auto">
      <div
        ref={frameRef}
        role="group"
        tabIndex={disabled ? -1 : 0}
        aria-label="Square crop area. Drag the photo or use the arrow keys to position the face inside the guide."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
        className={`relative aspect-square w-full overflow-hidden rounded-lg bg-slate-200 touch-none select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/40 ${
          disabled ? "opacity-70" : "cursor-move"
        }`}
      >
        <img
          src={src}
          alt="Photo being cropped"
          draggable={false}
          className="absolute max-w-none pointer-events-none"
          style={{
            width: `${(imageWidth / rect.width) * 100}%`,
            height: `${(imageHeight / rect.height) * 100}%`,
            left: `${(-rect.x / rect.width) * 100}%`,
            top: `${(-rect.y / rect.height) * 100}%`,
          }}
        />
        {/* Eyes belong 56–69% above the bottom edge; the oval is a 60%-tall head, inside the 50–69% rule. */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-x-0 top-[31%] h-[13%] border-y border-dashed border-white bg-blue-600/40" />
          <span className="absolute right-1 top-[32.5%] rounded bg-blue-700 px-1 py-0.5 text-[10px] font-semibold leading-none text-white">Eyes here</span>
          <div className="absolute left-[28%] top-[9%] h-[60%] w-[44%] rounded-[50%] border-2 border-dashed border-white shadow-[0_0_0_1px_rgba(15,23,42,0.35)]" />
        </div>
      </div>

      <label className="mt-3 flex items-center gap-3 text-xs font-medium text-slate-600">
        <span className="shrink-0">Zoom</span>
        <input
          type="range"
          min={1}
          max={maxZoom}
          step={0.01}
          value={clamp(crop.zoom, 1, maxZoom)}
          disabled={disabled || !canZoom}
          onChange={(event) => onChange({ ...crop, zoom: Number(event.target.value) })}
          className="w-full accent-blue-600 disabled:opacity-40"
        />
      </label>
      <p className="mt-1 text-[11px] text-slate-500">
        {canZoom
          ? "Drag the photo so the head fills the oval and the eyes sit in the blue band."
          : "Drag to position. Zoom is off because this photo has no spare pixels at the chosen size."}
      </p>
    </div>
  )
}
