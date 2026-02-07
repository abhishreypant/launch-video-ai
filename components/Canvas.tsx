"use client"

import { useRef, useEffect, forwardRef, useImperativeHandle } from "react"
import { useEditorStore } from "@/store/useEditorStore"
import { FrameRenderer } from "./FrameRenderer"
import { ASPECT_RATIO } from "@/lib/constants"

export type CanvasHandle = {
  getElement: () => HTMLDivElement | null
}

export const Canvas = forwardRef<CanvasHandle>(function Canvas(_, ref) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const { brand, frames, activeFrameId } = useEditorStore()

  const activeFrame = frames.find((f) => f.id === activeFrameId) || frames[0]

  useImperativeHandle(ref, () => ({
    getElement: () => canvasRef.current,
  }))

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const resizeObserver = new ResizeObserver(() => {
      const { width, height } = container.getBoundingClientRect()
      const padding = 48 // 24px on each side
      const availableWidth = width - padding
      const availableHeight = height - padding
      const containerRatio = availableWidth / availableHeight

      if (canvasRef.current) {
        if (containerRatio > ASPECT_RATIO) {
          // Container is wider than canvas ratio - fit to height
          const canvasWidth = availableHeight * ASPECT_RATIO
          canvasRef.current.style.width = `${canvasWidth}px`
          canvasRef.current.style.height = `${availableHeight}px`
        } else {
          // Container is taller than canvas ratio - fit to width
          const canvasHeight = availableWidth / ASPECT_RATIO
          canvasRef.current.style.width = `${availableWidth}px`
          canvasRef.current.style.height = `${canvasHeight}px`
        }
      }
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative flex h-full w-full items-center justify-center bg-background p-6"
      style={{ userSelect: "none" }}
    >
      <div
        ref={canvasRef}
        className="relative overflow-hidden rounded-lg shadow-2xl ring-1 ring-border"
        style={{
          ["--canvas-width" as string]: "1920px",
          ["--canvas-height" as string]: "1080px",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        {activeFrame && <FrameRenderer frame={activeFrame} brand={brand} />}
      </div>
    </div>
  )
})
