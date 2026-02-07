import { useCurrentFrame, useVideoConfig } from "remotion"
import {
  AnimationPhase,
  getAnimationPhase,
  getPhaseProgress,
  ANIMATION_PHASES,
} from "../utils/timing"

type AnimationPhaseTiming = {
  animateInEnd: number
  holdEnd: number
}

type UseAnimationPhaseResult = {
  frame: number
  progress: number
  phase: AnimationPhase
  phaseProgress: number
  inProgress: number
  holdProgress: number
  outProgress: number
}

export function useAnimationPhase(
  timing: AnimationPhaseTiming = ANIMATION_PHASES.standard
): UseAnimationPhaseResult {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()

  const progress = frame / durationInFrames
  const { animateInEnd, holdEnd } = timing

  const phase = getAnimationPhase(progress, animateInEnd, holdEnd)
  const phaseProgress = getPhaseProgress(progress, animateInEnd, holdEnd)

  // Individual phase progress values (clamped 0-1)
  const inProgress =
    progress < animateInEnd ? progress / animateInEnd : progress < holdEnd ? 1 : 1

  const holdProgress =
    progress < animateInEnd
      ? 0
      : progress < holdEnd
        ? (progress - animateInEnd) / (holdEnd - animateInEnd)
        : 1

  const outProgress =
    progress < holdEnd ? 0 : (progress - holdEnd) / (1 - holdEnd)

  return {
    frame,
    progress,
    phase,
    phaseProgress,
    inProgress: Math.min(1, Math.max(0, inProgress)),
    holdProgress: Math.min(1, Math.max(0, holdProgress)),
    outProgress: Math.min(1, Math.max(0, outProgress)),
  }
}
