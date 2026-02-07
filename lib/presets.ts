// ============================================
// VIDEO TEMPLATE SYSTEM
// Animation configs and utilities
// Preset system to be rebuilt with AI-generated frames
// ============================================

import { EasingType } from "./types"

// Easing functions for CSS animations
export const EASING_FUNCTIONS: Record<EasingType, string> = {
  "ease-out": "cubic-bezier(0.16, 1, 0.3, 1)",
  "ease-in-out": "cubic-bezier(0.65, 0, 0.35, 1)",
  "ease-out-back": "cubic-bezier(0.34, 1.56, 0.64, 1)",
  "ease-out-elastic": "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
  "linear": "linear",
}

// Preset system will be rebuilt to store AI-generated frame configurations
