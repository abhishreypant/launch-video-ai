import { NextRequest, NextResponse } from "next/server"
import { Brand, Frame } from "@/lib/types"
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "@/lib/constants"

type RenderInfoRequestBody = {
  brand: Brand
  frames: Frame[]
  fps?: number
}

// Calculate total frame count
function calculateTotalFrames(frames: Frame[], fps: number): number {
  return frames.reduce((total, frame) => total + Math.ceil(frame.duration * fps), 0)
}

/**
 * API endpoint for getting render metadata
 * POST /api/render/info
 * Body: { brand, frames, fps }
 * Returns: Metadata about the video render (total frames, duration, etc.)
 */
export async function POST(request: NextRequest) {
  try {
    const body: RenderInfoRequestBody = await request.json()
    const { brand, frames, fps = 30 } = body

    if (!brand || !frames || frames.length === 0) {
      return NextResponse.json(
        { error: "Invalid request body: brand and frames are required" },
        { status: 400 }
      )
    }

    const totalFrames = calculateTotalFrames(frames, fps)
    const totalDuration = frames.reduce((sum, f) => sum + f.duration, 0)

    // Calculate frame ranges for each slide
    const slideInfo = frames.map((frame, index) => {
      const frameCount = Math.ceil(frame.duration * fps)
      const startFrame = frames
        .slice(0, index)
        .reduce((sum, f) => sum + Math.ceil(f.duration * fps), 0)

      return {
        index,
        name: frame.name,
        duration: frame.duration,
        frameCount,
        startFrame,
        endFrame: startFrame + frameCount - 1,
      }
    })

    return NextResponse.json({
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      fps,
      totalFrames,
      totalDuration,
      slideCount: frames.length,
      slides: slideInfo,
      brand: {
        name: brand.name,
        palettePreview: {
          primary: brand.palette.primary,
          secondary: brand.palette.secondary,
          background: brand.palette.background,
        },
      },
    })
  } catch (error) {
    console.error("Render info error:", error)
    return NextResponse.json(
      {
        error: "Failed to get render info",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}
