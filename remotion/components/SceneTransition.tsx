import React from "react"
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion"

type TransitionType = "fade" | "slideLeft" | "slideRight" | "slideUp" | "slideDown" | "scale" | "wipe"

type SceneTransitionProps = {
  children: React.ReactNode
  transitionDuration?: number // frames
  enterFrom?: TransitionType
  exitTo?: TransitionType
}

// Custom ease-out cubic for smooth, quick transitions
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3)

// Smooth ease-out expo for sexy quick transitions
const easeOutExpo = (t: number): number => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  children,
  transitionDuration = 12, // ~0.4s at 30fps - quick and snappy
  enterFrom = "slideUp",
  exitTo = "slideDown",
}) => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()

  // Calculate transition phases
  const enterEnd = transitionDuration
  const exitStart = durationInFrames - transitionDuration

  // Enter animation progress (0 to 1)
  const enterProgress = interpolate(frame, [0, enterEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  })

  // Exit animation progress (0 to 1)
  const exitProgress = interpolate(frame, [exitStart, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  })

  // Calculate enter transform values
  const getEnterTransform = (): { x: number; y: number; scale: number; opacity: number } => {
    const progress = enterProgress
    const eased = easeOutExpo(progress)

    switch (enterFrom) {
      case "slideLeft":
        return { x: -100 * (1 - eased), y: 0, scale: 1, opacity: eased }
      case "slideRight":
        return { x: 100 * (1 - eased), y: 0, scale: 1, opacity: eased }
      case "slideUp":
        return { x: 0, y: 60 * (1 - eased), scale: 1, opacity: eased }
      case "slideDown":
        return { x: 0, y: -60 * (1 - eased), scale: 1, opacity: eased }
      case "scale":
        return { x: 0, y: 0, scale: 0.9 + 0.1 * eased, opacity: eased }
      case "wipe":
        return { x: 0, y: 0, scale: 1, opacity: eased }
      case "fade":
      default:
        return { x: 0, y: 0, scale: 1, opacity: eased }
    }
  }

  // Calculate exit transform values
  const getExitTransform = (): { x: number; y: number; scale: number; opacity: number } => {
    const progress = exitProgress
    const eased = easeOutCubic(progress)

    switch (exitTo) {
      case "slideLeft":
        return { x: -80 * eased, y: 0, scale: 1, opacity: 1 - eased }
      case "slideRight":
        return { x: 80 * eased, y: 0, scale: 1, opacity: 1 - eased }
      case "slideUp":
        return { x: 0, y: -50 * eased, scale: 1, opacity: 1 - eased }
      case "slideDown":
        return { x: 0, y: 50 * eased, scale: 1, opacity: 1 - eased }
      case "scale":
        return { x: 0, y: 0, scale: 1 - 0.1 * eased, opacity: 1 - eased }
      case "wipe":
        return { x: 0, y: 0, scale: 1, opacity: 1 - eased }
      case "fade":
      default:
        return { x: 0, y: 0, scale: 1, opacity: 1 - eased }
    }
  }

  // Combine enter and exit transforms
  const isEntering = frame < enterEnd
  const isExiting = frame >= exitStart
  const isHolding = !isEntering && !isExiting

  let transform = { x: 0, y: 0, scale: 1, opacity: 1 }

  if (isEntering) {
    transform = getEnterTransform()
  } else if (isExiting) {
    transform = getExitTransform()
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        inset: 0,
        opacity: transform.opacity,
        transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale})`,
        willChange: "transform, opacity",
      }}
    >
      {children}
    </div>
  )
}

// Transition presets for different scene types
export const TRANSITION_PRESETS = {
  // Quick fade for most scenes
  quick: { transitionDuration: 10, enterFrom: "fade" as TransitionType, exitTo: "fade" as TransitionType },
  // Slide up for emphasis
  slideUp: { transitionDuration: 12, enterFrom: "slideUp" as TransitionType, exitTo: "slideUp" as TransitionType },
  // Scale for dramatic effect
  scale: { transitionDuration: 15, enterFrom: "scale" as TransitionType, exitTo: "scale" as TransitionType },
  // Wipe for clean transitions
  wipe: { transitionDuration: 12, enterFrom: "slideLeft" as TransitionType, exitTo: "slideRight" as TransitionType },
  // Sweep - slide in from right, out to left
  sweep: { transitionDuration: 12, enterFrom: "slideRight" as TransitionType, exitTo: "slideLeft" as TransitionType },
}
