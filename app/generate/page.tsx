"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  IconLink,
  IconSparkles,
  IconLoader2,
  IconCheck,
  IconVideo,
  IconAlertCircle,
} from "@tabler/icons-react"
import { Brand, Frame } from "@/lib/types"

type GenerationStep = "idle" | "generating" | "complete" | "error"

type GeneratedData = {
  brand: Brand | null
  frames: Frame[] | null
}

export default function GeneratePage() {
  const [url, setUrl] = useState("")
  const [step, setStep] = useState<GenerationStep>("idle")
  const [error, setError] = useState<string | null>(null)
  const [data, setData] = useState<GeneratedData>({
    brand: null,
    frames: null,
  })

  const isValidUrl = (urlString: string) => {
    try {
      new URL(urlString)
      return true
    } catch {
      return false
    }
  }

  const handleGenerate = async () => {
    if (!url || !isValidUrl(url)) {
      setError("Please enter a valid URL")
      return
    }

    setError(null)
    setStep("generating")
    setData({ brand: null, frames: null })

    try {
      // TODO: Implement actual AI generation
      // For now, this is a placeholder
      await new Promise((resolve) => setTimeout(resolve, 2000))

      setStep("complete")
      setError("AI frame generation is being rebuilt. Please check back soon.")
    } catch (err) {
      setStep("error")
      setError(err instanceof Error ? err.message : "Failed to generate video")
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">Generate Launch Video</h1>
          <p className="text-muted-foreground">
            Enter a URL and let AI create a professional launch video
          </p>
        </div>

        {/* URL Input */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <IconLink className="size-5" />
              Website URL
            </CardTitle>
            <CardDescription>
              We&apos;ll analyze your website and generate frames with AI
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-3">
              <Input
                placeholder="https://yourproduct.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="flex-1"
                disabled={step === "generating"}
              />
              <Button
                onClick={handleGenerate}
                disabled={!url || step === "generating"}
                className="gap-2"
              >
                {step === "generating" ? (
                  <>
                    <IconLoader2 className="size-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <IconSparkles className="size-4" />
                    Generate
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Status/Progress */}
        {step === "generating" && (
          <Card>
            <CardContent className="py-8">
              <div className="flex flex-col items-center gap-4">
                <IconLoader2 className="size-8 animate-spin text-primary" />
                <p className="text-muted-foreground">
                  AI is generating your video frames...
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error Display */}
        {error && (
          <Card className="border-destructive/50">
            <CardContent className="py-6">
              <div className="flex items-center gap-3 text-destructive">
                <IconAlertCircle className="size-5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {step === "complete" && data.frames && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconCheck className="size-5 text-green-500" />
                Generated Frames
              </CardTitle>
              <CardDescription>
                {data.frames.length} frames generated
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.frames.map((frame, index) => (
                  <FrameCard key={frame.id} frame={frame} index={index} />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Open in Editor */}
        {step === "complete" && data.frames && (
          <div className="flex justify-center">
            <Button size="lg" className="gap-2">
              <IconVideo className="size-5" />
              Open in Editor
            </Button>
          </div>
        )}

        {/* Info Card */}
        <Card className="bg-muted/50">
          <CardContent className="py-6">
            <div className="text-center space-y-2">
              <h3 className="font-semibold">New AI-Powered Frame Generation</h3>
              <p className="text-sm text-muted-foreground">
                This feature is being rebuilt. Each frame will be generated with custom HTML, CSS,
                and animations by AI, giving you complete creative freedom.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function FrameCard({ frame, index }: { frame: Frame; index: number }) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <Badge variant="outline">Frame {index + 1}</Badge>
          <span className="text-xs text-muted-foreground">{frame.duration}s</span>
        </div>
        <h3 className="font-medium mt-2">{frame.name}</h3>
      </div>
      <div className="p-4 text-xs text-muted-foreground">
        <p>HTML: {frame.code.html.length} chars</p>
        <p>CSS: {frame.code.css.length} chars</p>
        <p className="mt-2">
          Enter: {frame.enterTransition.type} • Exit: {frame.exitTransition.type}
        </p>
      </div>
    </div>
  )
}
