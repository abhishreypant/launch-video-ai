// Animation phase timing constants
// Standard pattern: 15% animate in, 70% hold, 15% animate out

export const ANIMATION_PHASES = {
  standard: {
    animateInEnd: 0.15,
    holdEnd: 0.85,
  },
  fast: {
    animateInEnd: 0.2,
    holdEnd: 0.8,
  },
  slow: {
    animateInEnd: 0.25,
    holdEnd: 0.75,
  },
  showcase: {
    animateInEnd: 0.3,
    holdEnd: 0.7,
  },
} as const

export type AnimationPhase = "in" | "hold" | "out"

export function getAnimationPhase(
  progress: number,
  animateInEnd: number = ANIMATION_PHASES.standard.animateInEnd,
  holdEnd: number = ANIMATION_PHASES.standard.holdEnd
): AnimationPhase {
  if (progress < animateInEnd) return "in"
  if (progress < holdEnd) return "hold"
  return "out"
}

export function getPhaseProgress(
  progress: number,
  animateInEnd: number = ANIMATION_PHASES.standard.animateInEnd,
  holdEnd: number = ANIMATION_PHASES.standard.holdEnd
): number {
  if (progress < animateInEnd) {
    return progress / animateInEnd
  }
  if (progress < holdEnd) {
    return (progress - animateInEnd) / (holdEnd - animateInEnd)
  }
  return (progress - holdEnd) / (1 - holdEnd)
}

// Canvas dimensions - Default 1080p, can be overridden for 4K
export const CANVAS_WIDTH = 1920
export const CANVAS_HEIGHT = 1080
export const FPS = 30

// Resolution presets
export const RESOLUTIONS = {
  "1080p": { width: 1920, height: 1080 },
  "4k": { width: 3840, height: 2160 },
} as const

export type ResolutionKey = keyof typeof RESOLUTIONS
