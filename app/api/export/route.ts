import { NextRequest, NextResponse } from "next/server"
import { bundle } from "@remotion/bundler"
import { renderMedia, selectComposition } from "@remotion/renderer"
import { Brand, Frame } from "@/lib/types"
import { BACKGROUND_AUDIO_URL } from "@/lib/constants"
import { FPS, RESOLUTIONS, ResolutionKey } from "@/remotion/utils/timing"
import { calculateTotalDurationInFrames } from "@/remotion/compositions/MainComposition"
import path from "path"
import fs from "fs"
import os from "os"
import ffmpeg from "fluent-ffmpeg"
import ffmpegInstaller from "@ffmpeg-installer/ffmpeg"

// Set ffmpeg path
ffmpeg.setFfmpegPath(ffmpegInstaller.path)

type ExportRequestBody = {
  brand: Brand
  frames: Frame[]
  resolution?: ResolutionKey
}

// Cache the bundled path
let bundledPath: string | null = null

async function getBundledPath(): Promise<string> {
  if (bundledPath) {
    return bundledPath
  }

  const entryPoint = path.join(process.cwd(), "remotion", "index.ts")

  bundledPath = await bundle({
    entryPoint,
    webpackOverride: (config) => ({
      ...config,
      resolve: {
        ...config.resolve,
        alias: {
          ...config.resolve?.alias,
          "@": path.join(process.cwd()),
        },
      },
    }),
  })

  return bundledPath
}

async function downloadAudio(url: string, outputPath: string): Promise<void> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to download audio: ${response.status}`)
  }
  const buffer = await response.arrayBuffer()
  fs.writeFileSync(outputPath, Buffer.from(buffer))
}

function mergeVideoAudio(
  videoPath: string,
  audioPath: string,
  outputPath: string,
  duration: number
): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(videoPath)
      .input(audioPath)
      .outputOptions([
        "-c:v copy",
        "-c:a aac",
        "-b:a 192k",
        `-t ${duration}`,
        "-movflags +faststart",
      ])
      .output(outputPath)
      .on("end", () => resolve())
      .on("error", (err) => reject(err))
      .run()
  })
}

export async function POST(request: NextRequest) {
  let tempDir = ""

  try {
    const body: ExportRequestBody = await request.json()
    const { brand, frames, resolution = "1080p" } = body
    const { width, height } = RESOLUTIONS[resolution]

    if (!brand || !frames || frames.length === 0) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      )
    }

    // Calculate total duration
    const durationInFrames = calculateTotalDurationInFrames(frames, FPS)
    const totalDuration = durationInFrames / FPS

    // Get or create the bundled Remotion project (cached after first call)
    const bundlePath = await getBundledPath()

    // Create temp directory for output (after bundle succeeds)
    tempDir = path.join(os.tmpdir(), `video-export-${Date.now()}`)
    fs.mkdirSync(tempDir, { recursive: true })

    const videoPath = path.join(tempDir, "video.mp4")
    const audioPath = path.join(tempDir, "audio.mp3")
    const outputPath = path.join(tempDir, "output.mp4")

    // Download audio file in parallel with rendering
    const audioPromise = downloadAudio(BACKGROUND_AUDIO_URL, audioPath)

    // Select the composition
    const composition = await selectComposition({
      serveUrl: bundlePath,
      id: "LaunchVideo",
      inputProps: {
        brand,
        frames,
      },
    })

    // Override duration with our calculated duration
    const compositionWithDuration = {
      ...composition,
      durationInFrames,
    }

    // Render the video using Remotion with high quality settings
    await renderMedia({
      composition: {
        ...compositionWithDuration,
        width,
        height,
      },
      serveUrl: bundlePath,
      codec: "h264",
      outputLocation: videoPath,
      inputProps: {
        brand,
        frames,
      },
      chromiumOptions: {
        enableMultiProcessOnLinux: true,
      },
      // High quality encoding settings
      crf: 18, // Lower = higher quality (18 is visually lossless)
      pixelFormat: "yuv420p",
    })

    // Wait for audio download to complete
    await audioPromise

    // Merge video and audio into final MP4
    await mergeVideoAudio(videoPath, audioPath, outputPath, totalDuration)

    // Read the final MP4
    const videoBuffer = fs.readFileSync(outputPath)

    // Cleanup temp files
    fs.rmSync(tempDir, { recursive: true, force: true })

    // Return video
    return new NextResponse(videoBuffer, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${brand.name.toLowerCase().replace(/\s+/g, "-")}-video.mp4"`,
      },
    })
  } catch (error) {
    console.error("Export error:", error)

    // Cleanup on error
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true })
    }

    return NextResponse.json(
      { error: "Export failed", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    )
  }
}
