"use client"

import { useRef, useState, useCallback, useEffect } from "react"
import { Canvas, CanvasHandle } from "@/components/Canvas"
import { Timeline } from "@/components/Timeline"
import { Inspector } from "@/components/Inspector"
import { useEditorStore } from "@/store/useEditorStore"
import { BACKGROUND_AUDIO_URL } from "@/lib/constants"
import { FrameRenderer, EmptyFrameState } from "@/components/FrameRenderer"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ThemeToggle } from "@/components/ThemeToggle"

export default function EditorPage() {
  const canvasRef = useRef<CanvasHandle>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const [isExporting, setIsExporting] = useState(false)
  const [volume, setVolume] = useState(80)
  const [isMuted, setIsMuted] = useState(false)

  // Initialize audio
  useEffect(() => {
    audioRef.current = new Audio(BACKGROUND_AUDIO_URL)
    audioRef.current.loop = true
    audioRef.current.volume = volume / 100
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
    }
  }, [])

  const { brand, frames, activeFrameId, setActiveFrame, play, pause, isPlaying } = useEditorStore()

  // Get the active frame
  const activeFrame = frames.find((f) => f.id === activeFrameId)

  // Handle play
  const handlePlay = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => {})
    }
    play()
  }, [play])

  // Handle pause
  const handlePause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
    pause()
  }, [pause])

  // Handle restart
  const handleRestart = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0
      if (isPlaying) {
        audioRef.current.play().catch(() => {})
      }
    }
    if (frames.length > 0) {
      setActiveFrame(frames[0].id)
    }
    play()
  }, [play, isPlaying, frames, setActiveFrame])

  // Handle go to end
  const handleGoToEnd = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    if (frames.length > 0) {
      setActiveFrame(frames[frames.length - 1].id)
    }
    pause()
  }, [pause, frames, setActiveFrame])

  // Handle volume change
  const handleVolumeChange = useCallback((newVolume: number) => {
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume / 100
    }
    if (newVolume > 0 && isMuted) {
      setIsMuted(false)
    }
  }, [isMuted])

  // Handle toggle mute
  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const newMuted = !prev
      if (audioRef.current) {
        audioRef.current.muted = newMuted
      }
      return newMuted
    })
  }, [])

  // Handle space key for play/pause toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) {
        e.preventDefault()
        if (isPlaying) {
          handlePause()
        } else {
          handlePlay()
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isPlaying, handlePlay, handlePause])

  // Handle export
  const handleExport = async () => {
    setIsExporting(true)
    try {
      const state = useEditorStore.getState()
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: state.brand,
          frames: state.frames,
        }),
      })

      if (!response.ok) {
        throw new Error("Export failed")
      }

      // Download the video
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${brand.name.toLowerCase().replace(/\s+/g, "-")}-video.mp4`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Export error:", error)
      alert("Export failed. Please try again.")
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background">
      {/* Header Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">V</span>
          </div>
          <Separator orientation="vertical" className="h-6" />
          <span className="text-sm font-medium text-foreground">{brand.name}_project</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            onClick={handleExport}
            disabled={isExporting || frames.length === 0}
            size="sm"
            className="px-6"
          >
            {isExporting ? "Exporting..." : "Export"}
          </Button>
        </div>
      </header>

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Canvas/Preview area */}
        <div className="relative flex-1 overflow-hidden flex items-center justify-center p-6 bg-muted/20">
          <div
            className="relative overflow-hidden rounded-lg shadow-2xl"
            style={{
              width: "100%",
              maxWidth: "calc((100vh - 280px) * 16 / 9)",
              aspectRatio: "16 / 9",
              background: brand.palette.background,
            }}
          >
            {activeFrame ? (
              <FrameRenderer frame={activeFrame} brand={brand} />
            ) : (
              <EmptyFrameState />
            )}
          </div>
        </div>

        {/* Inspector area */}
        <div className="w-72 shrink-0">
          <Inspector />
        </div>
      </div>

      {/* Timeline area */}
      <div className="h-36 shrink-0">
        <Timeline
          onPlay={handlePlay}
          onPause={handlePause}
          onRestart={handleRestart}
          onGoToEnd={handleGoToEnd}
          volume={volume}
          onVolumeChange={handleVolumeChange}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      </div>
    </div>
  )
}
