import React, { useMemo } from "react"
import { Sequence, useVideoConfig, useCurrentFrame, interpolate, Easing } from "remotion"
import { Brand, Frame, TransitionType, EasingType } from "@/lib/types"
import { FPS, CANVAS_WIDTH, CANVAS_HEIGHT } from "../utils/timing"
import { getFontFamily, getFontWeight } from "@/lib/constants"

export type MainCompositionProps = {
  brand: Brand
  frames: Frame[]
}

// Transition duration in frames (default ~0.5s at 30fps)
const DEFAULT_TRANSITION_FRAMES = 15

// Convert easing type to Remotion easing function
function getEasing(easing: EasingType): ((t: number) => number) {
  switch (easing) {
    case "ease-out":
      return Easing.out(Easing.cubic)
    case "ease-in-out":
      return Easing.inOut(Easing.cubic)
    case "ease-out-back":
      return Easing.out(Easing.back(1.5))
    case "ease-out-elastic":
      return Easing.out(Easing.elastic(1))
    case "linear":
    default:
      return Easing.linear
  }
}

// Get transform/opacity for transition
function getTransitionStyles(
  type: TransitionType,
  progress: number, // 0 = not visible, 1 = fully visible
  isEnter: boolean
): React.CSSProperties {
  // For exit, we reverse the direction
  const direction = isEnter ? 1 : -1

  switch (type) {
    case "slide-left":
      return {
        transform: `translateX(${(1 - progress) * 100 * direction}%)`,
        opacity: progress,
      }
    case "slide-right":
      return {
        transform: `translateX(${(1 - progress) * -100 * direction}%)`,
        opacity: progress,
      }
    case "slide-up":
      return {
        transform: `translateY(${(1 - progress) * 100 * direction}%)`,
        opacity: progress,
      }
    case "slide-down":
      return {
        transform: `translateY(${(1 - progress) * -100 * direction}%)`,
        opacity: progress,
      }
    case "scale":
      return {
        transform: `scale(${0.8 + progress * 0.2})`,
        opacity: progress,
      }
    case "none":
      return {
        opacity: 1,
      }
    case "fade":
    default:
      return {
        opacity: progress,
      }
  }
}

// Component that renders AI-generated HTML/CSS with transitions
type FrameRendererProps = {
  frame: Frame
  brand: Brand
}

const FrameRenderer: React.FC<FrameRendererProps> = ({ frame, brand }) => {
  const videoConfig = useVideoConfig()
  const currentFrame = useCurrentFrame()

  const durationInFrames = Math.ceil(frame.duration * videoConfig.fps)
  const enterTransitionFrames = Math.ceil(frame.enterTransition.duration * videoConfig.fps)
  const exitTransitionFrames = Math.ceil(frame.exitTransition.duration * videoConfig.fps)

  // Calculate transition progress
  let transitionStyle: React.CSSProperties = {}

  if (currentFrame < enterTransitionFrames) {
    // Enter transition
    const progress = interpolate(
      currentFrame,
      [0, enterTransitionFrames],
      [0, 1],
      { easing: getEasing(frame.enterTransition.easing) }
    )
    transitionStyle = getTransitionStyles(frame.enterTransition.type, progress, true)
  } else if (currentFrame > durationInFrames - exitTransitionFrames) {
    // Exit transition
    const progress = interpolate(
      currentFrame,
      [durationInFrames - exitTransitionFrames, durationInFrames],
      [1, 0],
      { easing: getEasing(frame.exitTransition.easing) }
    )
    transitionStyle = getTransitionStyles(frame.exitTransition.type, progress, false)
  } else {
    // Fully visible
    transitionStyle = { opacity: 1 }
  }

  // Generate CSS variables for brand colors
  const cssVariables = useMemo(() => `
    :root {
      --color-primary: ${brand.palette.primary};
      --color-secondary: ${brand.palette.secondary};
      --color-tertiary: ${brand.palette.tertiary};
      --color-accent: ${brand.palette.accent};
      --color-background: ${brand.palette.background};
      --color-background-alt: ${brand.palette.backgroundAlt};
      --color-surface: ${brand.palette.surface};
      --color-overlay: ${brand.palette.overlay};
      --color-text: ${brand.palette.text};
      --color-text-muted: ${brand.palette.textMuted};
      --color-text-on-primary: ${brand.palette.textOnPrimary};
      --color-text-on-secondary: ${brand.palette.textOnSecondary};
      --color-border: ${brand.palette.border};
      --color-divider: ${brand.palette.divider};
      --color-glow: ${brand.palette.glow};
      --gradient-primary: ${brand.palette.gradientPrimary};
      --gradient-secondary: ${brand.palette.gradientSecondary};
      --font-family: ${getFontFamily(brand.typography.fontFamily)};
      --font-weight-heading: ${getFontWeight(brand.typography.headingWeight)};
      --font-weight-body: ${getFontWeight(brand.typography.bodyWeight)};
    }
  `, [brand])

  // Combine all CSS
  const fullCss = `
    ${cssVariables}

    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .frame-container {
      width: ${CANVAS_WIDTH}px;
      height: ${CANVAS_HEIGHT}px;
      position: relative;
      overflow: hidden;
      font-family: var(--font-family);
    }

    ${frame.code.css}
  `

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        top: 0,
        left: 0,
        ...transitionStyle,
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: fullCss }} />
      <div
        className="frame-container"
        dangerouslySetInnerHTML={{ __html: frame.code.html }}
      />
    </div>
  )
}

export const MainComposition: React.FC<MainCompositionProps> = ({ brand, frames }) => {
  const { fps } = useVideoConfig()

  // Calculate frame start positions with overlap for smooth transitions
  let currentFrameStart = 0
  const sequences = frames.map((frame, index) => {
    const durationInFrames = Math.ceil(frame.duration * fps)
    const startFrame = currentFrameStart

    // Calculate overlap based on exit transition of current and enter of next
    const exitTransitionFrames = Math.ceil(frame.exitTransition.duration * fps)
    const nextEnterFrames = index < frames.length - 1
      ? Math.ceil(frames[index + 1].enterTransition.duration * fps)
      : 0
    const overlapFrames = Math.min(exitTransitionFrames, nextEnterFrames)

    // Move start position for next frame
    currentFrameStart += durationInFrames - overlapFrames

    return (
      <Sequence
        key={frame.id}
        from={startFrame}
        durationInFrames={durationInFrames}
        name={frame.name}
      >
        <FrameRenderer frame={frame} brand={brand} />
      </Sequence>
    )
  })

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: brand.palette.background,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {sequences}
    </div>
  )
}

// Helper to calculate total duration in frames (accounting for transition overlaps)
export function calculateTotalDurationInFrames(frames: Frame[], fps: number = FPS): number {
  if (frames.length === 0) return 0

  let totalFrames = 0

  for (let i = 0; i < frames.length; i++) {
    const frame = frames[i]
    const durationInFrames = Math.ceil(frame.duration * fps)

    if (i === 0) {
      totalFrames += durationInFrames
    } else {
      // Calculate overlap with previous frame
      const prevExitFrames = Math.ceil(frames[i - 1].exitTransition.duration * fps)
      const currentEnterFrames = Math.ceil(frame.enterTransition.duration * fps)
      const overlapFrames = Math.min(prevExitFrames, currentEnterFrames)

      totalFrames += durationInFrames - overlapFrames
    }
  }

  return totalFrames
}
