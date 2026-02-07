// Shared easing functions between GSAP editor preview and Remotion export
// These are extracted from lib/html-templates/base.ts and frame files

export const easings = {
  linear: (t: number): number => t,

  easeIn: (t: number): number => t * t,

  easeInCubic: (t: number): number => t * t * t,

  easeOut: (t: number): number => 1 - (1 - t) * (1 - t),

  easeOutCubic: (t: number): number => 1 - Math.pow(1 - t, 3),

  easeInOut: (t: number): number =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,

  easeOutBack: (t: number): number => {
    const c1 = 1.70158
    const c3 = c1 + 1
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
  },

  easeOutElastic: (t: number): number => {
    const c4 = (2 * Math.PI) / 3
    return t === 0
      ? 0
      : t === 1
        ? 1
        : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1
  },

  easeOutExpo: (t: number): number => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
}

// Utility function to interpolate between values
export function interpolate(
  progress: number,
  inputRange: [number, number],
  outputRange: [number, number],
  easing: (t: number) => number = easings.linear
): number {
  const [inputMin, inputMax] = inputRange
  const [outputMin, outputMax] = outputRange

  // Clamp progress to input range
  const clampedProgress = Math.max(inputMin, Math.min(inputMax, progress))

  // Normalize to 0-1 range
  const normalizedProgress = (clampedProgress - inputMin) / (inputMax - inputMin)

  // Apply easing
  const easedProgress = easing(normalizedProgress)

  // Map to output range
  return outputMin + (outputMax - outputMin) * easedProgress
}
