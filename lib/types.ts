// Transition types for entering/exiting frames
export type TransitionType = "fade" | "slide-left" | "slide-right" | "slide-up" | "slide-down" | "scale" | "none"
export type EasingType = "ease-out" | "ease-in-out" | "ease-out-back" | "ease-out-elastic" | "linear"

// Frame transition configuration
export type FrameTransition = {
  type: TransitionType
  duration: number // in seconds
  easing: EasingType
}

// AI-generated frame content
export type FrameCode = {
  html: string   // HTML content (can use CSS variables for brand colors)
  css: string    // CSS including @keyframes animations
}

// The new Frame type - AI generates everything inside
export type Frame = {
  id: string
  name: string                    // Human-readable name for the frame
  duration: number                // Total duration in seconds
  code: FrameCode                 // AI-generated HTML + CSS
  enterTransition: FrameTransition
  exitTransition: FrameTransition
}

// Video-level settings
export type VideoSettings = {
  defaultTransition: FrameTransition  // Default transition if not specified per-frame
  fps: number
}

export type FontFamily =
  | "geist"
  | "inter"
  | "poppins"
  | "playfair"
  | "space-grotesk"
  | "dm-sans"

export type FontWeight = "normal" | "medium" | "semibold" | "bold" | "extrabold"

export type Typography = {
  fontFamily: FontFamily
  headingWeight: FontWeight
  bodyWeight: FontWeight
}

// Comprehensive color palette system
export type ColorPalette = {
  // Core brand colors
  primary: string
  secondary: string
  tertiary: string
  accent: string

  // Background colors
  background: string
  backgroundAlt: string
  surface: string
  overlay: string

  // Text colors
  text: string
  textMuted: string
  textOnPrimary: string
  textOnSecondary: string

  // UI elements
  border: string
  divider: string
  glow: string

  // Gradients (stored as CSS gradient strings)
  gradientPrimary: string
  gradientSecondary: string
}

export type Brand = {
  name: string
  logoUrl: string
  palette: ColorPalette
  typography: Typography
}

// Legacy support - maps old flat colors to palette
export type LegacyBrandColors = {
  primaryColor: string
  secondaryColor: string
  accentColor: string
  backgroundColor: string
}

export type EditorState = {
  brand: Brand
  frames: Frame[]
  activeFrameId: string | null
  isPlaying: boolean
  settings: VideoSettings
}

export type EditorActions = {
  setBrand: (brand: Partial<Brand>) => void
  setPalette: (palette: Partial<ColorPalette>) => void
  setFullPalette: (palette: ColorPalette) => void
  setTypography: (typography: Partial<Typography>) => void
  addFrame: (frame: Omit<Frame, "id">) => void
  updateFrame: (id: string, updates: Partial<Frame>) => void
  removeFrame: (id: string) => void
  setActiveFrame: (id: string | null) => void
  reorderFrames: (frames: Frame[]) => void
  setSettings: (settings: Partial<VideoSettings>) => void
  play: () => void
  pause: () => void
}

export type EditorStore = EditorState & EditorActions
