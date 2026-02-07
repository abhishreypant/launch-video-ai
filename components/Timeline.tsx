"use client"

import { useMemo, useState, useEffect, useRef } from "react"
import { useEditorStore } from "@/store/useEditorStore"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Frame } from "@/lib/types"
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  Music,
} from "lucide-react"

type TimelineProps = {
  onPlay: () => void
  onPause: () => void
  onRestart: () => void
  onGoToEnd: () => void
  volume: number
  onVolumeChange: (volume: number) => void
  isMuted: boolean
  onToggleMute: () => void
}

// Generate colors for frames
const FRAME_COLORS = [
  "bg-purple-500 hover:bg-purple-600",
  "bg-blue-500 hover:bg-blue-600",
  "bg-pink-500 hover:bg-pink-600",
  "bg-amber-500 hover:bg-amber-600",
  "bg-cyan-500 hover:bg-cyan-600",
  "bg-indigo-500 hover:bg-indigo-600",
  "bg-violet-500 hover:bg-violet-600",
  "bg-teal-500 hover:bg-teal-600",
  "bg-red-500 hover:bg-red-600",
  "bg-emerald-500 hover:bg-emerald-600",
]

function getFrameColor(index: number): string {
  return FRAME_COLORS[index % FRAME_COLORS.length]
}

// Calculate total duration from frames
function getTotalDuration(frames: Frame[]): number {
  return frames.reduce((total, frame) => total + frame.duration, 0)
}

export function Timeline({
  onPlay,
  onPause,
  onRestart,
  onGoToEnd,
  volume,
  onVolumeChange,
  isMuted,
  onToggleMute
}: TimelineProps) {
  const { frames, activeFrameId, isPlaying, setActiveFrame } = useEditorStore()
  const [currentTime, setCurrentTime] = useState(0)
  const animationRef = useRef<number | null>(null)
  const startTimeRef = useRef<number | null>(null)

  const totalDuration = getTotalDuration(frames)

  // Animate playhead when playing
  useEffect(() => {
    if (isPlaying && totalDuration > 0) {
      startTimeRef.current = performance.now() - (currentTime * 1000)

      const animate = () => {
        if (!startTimeRef.current) return

        const elapsed = (performance.now() - startTimeRef.current) / 1000

        if (elapsed >= totalDuration) {
          setCurrentTime(0)
          startTimeRef.current = null
          onPause()
          return
        }

        setCurrentTime(elapsed)
        animationRef.current = requestAnimationFrame(animate)
      }

      animationRef.current = requestAnimationFrame(animate)
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
        animationRef.current = null
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isPlaying, totalDuration, onPause])

  // Reset playhead when not playing and frames change
  useEffect(() => {
    if (!isPlaying) {
      setCurrentTime(0)
    }
  }, [frames, isPlaying])

  // Generate time markers
  const timeMarkers = useMemo(() => {
    if (totalDuration === 0) return [0]
    const markers: number[] = []
    const step = totalDuration <= 10 ? 1 : totalDuration <= 30 ? 5 : 10
    for (let i = 0; i <= totalDuration; i += step) {
      markers.push(i)
    }
    if (markers[markers.length - 1] < totalDuration) {
      markers.push(Math.ceil(totalDuration))
    }
    return markers
  }, [totalDuration])

  const handlePlayPause = () => {
    if (isPlaying) {
      onPause()
    } else {
      if (currentTime >= totalDuration) {
        setCurrentTime(0)
      }
      onPlay()
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    const ms = Math.floor((seconds % 1) * 100)
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}:${ms.toString().padStart(2, "0")}`
  }

  const formatTimeShort = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  // Calculate frame positions
  const framePositions = useMemo(() => {
    if (totalDuration === 0) return []
    let accumulated = 0
    return frames.map((frame, index) => {
      const start = accumulated
      accumulated += frame.duration
      return {
        ...frame,
        index,
        startPercent: (start / totalDuration) * 100,
        widthPercent: (frame.duration / totalDuration) * 100,
      }
    })
  }, [frames, totalDuration])

  const playheadPosition = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0

  if (frames.length === 0) {
    return (
      <Card className="flex h-full items-center justify-center rounded-none border-0 border-t bg-card">
        <p className="text-sm text-muted-foreground">No frames to display</p>
      </Card>
    )
  }

  return (
    <Card className="flex h-full flex-col rounded-none border-0 border-t bg-card">
      {/* Controls row */}
      <div className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
        {/* Playback controls */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onRestart}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Restart"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePlayPause}
            className="h-9 w-9 text-foreground"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onGoToEnd}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title="Go to end"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        {/* Time display */}
        <div className="flex items-center gap-2 font-mono text-xs ml-2">
          <span className="text-foreground">{formatTime(currentTime)}</span>
          <span className="text-muted-foreground">/</span>
          <span className="text-muted-foreground">{formatTime(totalDuration)}</span>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Volume controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleMute}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </Button>
          <Slider
            value={[isMuted ? 0 : volume]}
            onValueChange={(value) => onVolumeChange(value[0])}
            max={100}
            step={1}
            className="w-24"
          />
        </div>
      </div>

      {/* Timeline content */}
      <div className="relative flex-1 flex flex-col">
        {/* Time ruler */}
        <div className="relative h-6 shrink-0 border-b bg-muted/30 mx-4">
          {timeMarkers.map((time) => (
            <div
              key={time}
              className="absolute flex flex-col items-center"
              style={{ left: `${totalDuration > 0 ? (time / totalDuration) * 100 : 0}%` }}
            >
              <div className="h-2 w-px bg-muted-foreground/50" />
              <span className="mt-0.5 text-[9px] text-muted-foreground">
                {formatTimeShort(time)}
              </span>
            </div>
          ))}
        </div>

        {/* Tracks container */}
        <div className="flex-1 flex flex-col gap-1 mx-4 my-2">
          {/* Frame track */}
          <div className="relative h-12 rounded bg-muted/30 overflow-hidden">
            {/* Frame bars */}
            {framePositions.map((frame) => {
              const isActive = frame.id === activeFrameId
              return (
                <Button
                  key={frame.id}
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveFrame(frame.id)}
                  className={`absolute top-1/2 -translate-y-1/2 h-10 flex items-center justify-center rounded px-2 text-xs font-medium text-white border-0 ${
                    getFrameColor(frame.index)
                  } ${isActive ? "ring-2 ring-white ring-offset-1 ring-offset-background" : "opacity-80 hover:opacity-100"}`}
                  style={{
                    left: `${frame.startPercent}%`,
                    width: `${Math.max(frame.widthPercent, 5)}%`,
                  }}
                >
                  <span className="truncate">{frame.name}</span>
                </Button>
              )
            })}
          </div>

          {/* Audio track */}
          <div className="relative h-8 rounded bg-muted/30 overflow-hidden">
            <div className="absolute inset-y-1 left-0 right-0 mx-1 rounded bg-emerald-500/80 flex items-center px-2 gap-1">
              <Music className="h-3 w-3 text-white" />
              <span className="text-[10px] font-medium text-white truncate">Background Music</span>
              {/* Audio waveform visualization */}
              <div className="flex-1 flex items-center justify-center gap-px h-full">
                {Array.from({ length: 60 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-0.5 bg-white/60 rounded-full"
                    style={{
                      height: `${20 + Math.sin(i * 0.5) * 15 + Math.random() * 10}%`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Playhead marker - spans all tracks */}
          <div
            className="absolute top-6 bottom-2 w-0.5 bg-red-500 z-10 pointer-events-none"
            style={{ left: `calc(${playheadPosition}% + 16px)` }}
          >
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[6px] border-t-red-500" />
          </div>
        </div>
      </div>
    </Card>
  )
}
