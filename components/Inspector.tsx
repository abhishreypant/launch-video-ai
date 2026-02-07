"use client"

import { useEditorStore } from "@/store/useEditorStore"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  MIN_FRAME_DURATION,
  MAX_FRAME_DURATION,
  FONT_FAMILIES,
  FONT_WEIGHTS,
} from "@/lib/constants"
import { FontFamily, FontWeight, TransitionType, EasingType } from "@/lib/types"
import { Textarea } from "@/components/ui/textarea"

const TRANSITION_TYPES: { value: TransitionType; label: string }[] = [
  { value: "fade", label: "Fade" },
  { value: "slide-left", label: "Slide Left" },
  { value: "slide-right", label: "Slide Right" },
  { value: "slide-up", label: "Slide Up" },
  { value: "slide-down", label: "Slide Down" },
  { value: "scale", label: "Scale" },
  { value: "none", label: "None" },
]

const EASING_TYPES: { value: EasingType; label: string }[] = [
  { value: "ease-out", label: "Ease Out" },
  { value: "ease-in-out", label: "Ease In-Out" },
  { value: "ease-out-back", label: "Bounce" },
  { value: "ease-out-elastic", label: "Elastic" },
  { value: "linear", label: "Linear" },
]

export function Inspector() {
  const {
    brand,
    frames,
    activeFrameId,
    setBrand,
    setTypography,
    updateFrame,
    removeFrame,
  } = useEditorStore()

  const activeFrame = frames.find((f) => f.id === activeFrameId)

  return (
    <Card className="flex h-full flex-col rounded-none border-0 border-l bg-card">
      <Tabs defaultValue="brand" className="flex h-full flex-col">
        <div className="shrink-0 border-b px-2 pt-2">
          <TabsList className="w-full">
            <TabsTrigger value="brand" className="flex-1 text-xs">Brand</TabsTrigger>
            <TabsTrigger value="frame" className="flex-1 text-xs">Frame</TabsTrigger>
            <TabsTrigger value="styles" className="flex-1 text-xs">Styles</TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          {/* Brand Tab */}
          <TabsContent value="brand" className="mt-0 p-4 space-y-4">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Name</Label>
                <Input
                  value={brand.name}
                  onChange={(e) => setBrand({ name: e.target.value })}
                  className="h-8 bg-muted/50 border-0"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Logo URL</Label>
                <Input
                  value={brand.logoUrl}
                  onChange={(e) => setBrand({ logoUrl: e.target.value })}
                  placeholder="https://..."
                  className="h-8 bg-muted/50 border-0"
                />
              </div>
            </div>
          </TabsContent>

          {/* Frame Tab */}
          <TabsContent value="frame" className="mt-0 p-4 space-y-4">
            {activeFrame ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Frame Name</Label>
                  <Input
                    value={activeFrame.name}
                    onChange={(e) =>
                      updateFrame(activeFrame.id, { name: e.target.value })
                    }
                    className="h-8 bg-muted/50 border-0"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Duration (seconds)</Label>
                  <Input
                    type="number"
                    min={MIN_FRAME_DURATION}
                    max={MAX_FRAME_DURATION}
                    step={0.5}
                    value={activeFrame.duration}
                    onChange={(e) =>
                      updateFrame(activeFrame.id, {
                        duration: Math.max(
                          MIN_FRAME_DURATION,
                          Math.min(MAX_FRAME_DURATION, parseFloat(e.target.value) || MIN_FRAME_DURATION)
                        ),
                      })
                    }
                    className="h-8 bg-muted/50 border-0"
                  />
                </div>

                <Separator />

                {/* Enter Transition */}
                <div className="space-y-3">
                  <Label className="text-xs text-muted-foreground">Enter Transition</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={activeFrame.enterTransition.type}
                      onValueChange={(value: TransitionType) =>
                        updateFrame(activeFrame.id, {
                          enterTransition: { ...activeFrame.enterTransition, type: value },
                        })
                      }
                    >
                      <SelectTrigger className="h-8 bg-muted/50 border-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TRANSITION_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={activeFrame.enterTransition.easing}
                      onValueChange={(value: EasingType) =>
                        updateFrame(activeFrame.id, {
                          enterTransition: { ...activeFrame.enterTransition, easing: value },
                        })
                      }
                    >
                      <SelectTrigger className="h-8 bg-muted/50 border-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EASING_TYPES.map((e) => (
                          <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Exit Transition */}
                <div className="space-y-3">
                  <Label className="text-xs text-muted-foreground">Exit Transition</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Select
                      value={activeFrame.exitTransition.type}
                      onValueChange={(value: TransitionType) =>
                        updateFrame(activeFrame.id, {
                          exitTransition: { ...activeFrame.exitTransition, type: value },
                        })
                      }
                    >
                      <SelectTrigger className="h-8 bg-muted/50 border-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TRANSITION_TYPES.map((t) => (
                          <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select
                      value={activeFrame.exitTransition.easing}
                      onValueChange={(value: EasingType) =>
                        updateFrame(activeFrame.id, {
                          exitTransition: { ...activeFrame.exitTransition, easing: value },
                        })
                      }
                    >
                      <SelectTrigger className="h-8 bg-muted/50 border-0">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {EASING_TYPES.map((e) => (
                          <SelectItem key={e.value} value={e.value}>{e.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                {/* Code Editor (simplified - shows that code is AI generated) */}
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">Frame Code (AI Generated)</Label>
                  <div className="bg-muted/50 rounded-md p-3 text-xs text-muted-foreground">
                    <p>HTML: {activeFrame.code.html.length} characters</p>
                    <p>CSS: {activeFrame.code.css.length} characters</p>
                  </div>
                </div>

                <Separator />

                {frames.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFrame(activeFrame.id)}
                    className="w-full h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    Remove Frame
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground py-4 text-center">
                Select a frame to edit
              </p>
            )}
          </TabsContent>

          {/* Styles Tab */}
          <TabsContent value="styles" className="mt-0 p-4 space-y-4">
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-xs text-muted-foreground">Typography</Label>

                <div className="space-y-1.5">
                  <Label className="text-[10px] text-muted-foreground">Font Family</Label>
                  <Select
                    value={brand.typography.fontFamily}
                    onValueChange={(value: FontFamily) => setTypography({ fontFamily: value })}
                  >
                    <SelectTrigger className="h-8 bg-muted/50 border-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FONT_FAMILIES.map((font) => (
                        <SelectItem key={font.value} value={font.value}>
                          <span style={{ fontFamily: font.style }}>{font.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] text-muted-foreground">Heading Weight</Label>
                  <Select
                    value={brand.typography.headingWeight}
                    onValueChange={(value: FontWeight) => setTypography({ headingWeight: value })}
                  >
                    <SelectTrigger className="h-8 bg-muted/50 border-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FONT_WEIGHTS.map((weight) => (
                        <SelectItem key={weight.value} value={weight.value}>
                          <span style={{ fontWeight: weight.css }}>{weight.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[10px] text-muted-foreground">Body Weight</Label>
                  <Select
                    value={brand.typography.bodyWeight}
                    onValueChange={(value: FontWeight) => setTypography({ bodyWeight: value })}
                  >
                    <SelectTrigger className="h-8 bg-muted/50 border-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FONT_WEIGHTS.map((weight) => (
                        <SelectItem key={weight.value} value={weight.value}>
                          <span style={{ fontWeight: weight.css }}>{weight.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              {/* Preview */}
              <div className="space-y-3">
                <Label className="text-xs text-muted-foreground">Preview</Label>
                <div
                  className="rounded-lg p-4 space-y-2"
                  style={{ background: brand.palette.gradientPrimary }}
                >
                  <p
                    className="text-lg"
                    style={{
                      fontFamily: FONT_FAMILIES.find(f => f.value === brand.typography.fontFamily)?.style,
                      fontWeight: FONT_WEIGHTS.find(w => w.value === brand.typography.headingWeight)?.css,
                      color: brand.palette.text,
                    }}
                  >
                    Heading Text
                  </p>
                  <p
                    className="text-sm"
                    style={{
                      fontFamily: FONT_FAMILIES.find(f => f.value === brand.typography.fontFamily)?.style,
                      fontWeight: FONT_WEIGHTS.find(w => w.value === brand.typography.bodyWeight)?.css,
                      color: brand.palette.textMuted,
                    }}
                  >
                    Body text sample
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </Card>
  )
}
