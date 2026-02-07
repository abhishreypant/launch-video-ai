import { Brand, ColorPalette, Frame, FrameTransition, FontFamily, FontWeight, Typography, VideoSettings } from "./types"

export const DEFAULT_TYPOGRAPHY: Typography = {
  fontFamily: "playfair",
  headingWeight: "normal",
  bodyWeight: "normal",
}

// Helper to generate a full palette from core colors (dark background)
export function createPalette(
  primary: string,
  secondary: string,
  tertiary: string,
  accent: string,
  background: string
): ColorPalette {
  return {
    // Core
    primary,
    secondary,
    tertiary,
    accent,
    // Backgrounds
    background,
    backgroundAlt: adjustBrightness(background, 10),
    surface: adjustBrightness(background, 15),
    overlay: hexToRgba(background, 0.8),
    // Text
    text: "#FFFFFF",
    textMuted: "rgba(255, 255, 255, 0.6)",
    textOnPrimary: getContrastText(primary),
    textOnSecondary: getContrastText(secondary),
    // UI
    border: "rgba(255, 255, 255, 0.1)",
    divider: "rgba(255, 255, 255, 0.05)",
    glow: hexToRgba(primary, 0.4),
    // Gradients
    gradientPrimary: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
    gradientSecondary: `linear-gradient(135deg, ${secondary} 0%, ${tertiary} 100%)`,
  }
}

// Helper to generate a full palette with light background
export function createLightPalette(
  primary: string,
  secondary: string,
  tertiary: string,
  accent: string,
  background: string
): ColorPalette {
  return {
    // Core
    primary,
    secondary,
    tertiary,
    accent,
    // Backgrounds
    background,
    backgroundAlt: adjustBrightness(background, -5),
    surface: adjustBrightness(background, -8),
    overlay: hexToRgba(background, 0.9),
    // Text
    text: "#0A0A0A",
    textMuted: "rgba(10, 10, 10, 0.6)",
    textOnPrimary: getContrastText(primary),
    textOnSecondary: getContrastText(secondary),
    // UI
    border: "rgba(0, 0, 0, 0.1)",
    divider: "rgba(0, 0, 0, 0.05)",
    glow: hexToRgba(primary, 0.3),
    // Gradients
    gradientPrimary: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
    gradientSecondary: `linear-gradient(135deg, ${secondary} 0%, ${tertiary} 100%)`,
  }
}

// Utility functions for color manipulation
function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function adjustBrightness(hex: string, percent: number): string {
  const num = parseInt(hex.slice(1), 16)
  const amt = Math.round(2.55 * percent)
  const R = Math.min(255, Math.max(0, (num >> 16) + amt))
  const G = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt))
  const B = Math.min(255, Math.max(0, (num & 0x0000ff) + amt))
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1)}`
}

function getLuminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  return 0.299 * r + 0.587 * g + 0.114 * b
}

function getContrastText(background: string): string {
  return getLuminance(background) > 0.5 ? "#000000" : "#FFFFFF"
}

export const DEFAULT_PALETTE: ColorPalette = createPalette(
  "#A855F7", // primary - purple
  "#22D3EE", // secondary - cyan
  "#F472B6", // tertiary - pink
  "#FBBF24", // accent - amber
  "#0A0A0F"  // background - near black
)

export const DEFAULT_BRAND: Brand = {
  name: "FlowNote",
  logoUrl: "",
  palette: DEFAULT_PALETTE,
  typography: DEFAULT_TYPOGRAPHY,
}

// Default transition settings
export const DEFAULT_TRANSITION: FrameTransition = {
  type: "fade",
  duration: 0.5,
  easing: "ease-out",
}

// Default video settings
export const DEFAULT_VIDEO_SETTINGS: VideoSettings = {
  defaultTransition: DEFAULT_TRANSITION,
  fps: 30,
}

// Example frame with AI-generated code
// In production, AI generates the html/css with animations
export const EXAMPLE_FRAME: Omit<Frame, "id"> = {
  name: "Welcome",
  duration: 3,
  code: {
    html: `
      <div class="frame-content">
        <h1 class="title">Welcome</h1>
        <p class="subtitle">Your journey starts here</p>
      </div>
    `,
    css: `
      .frame-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 100%;
        width: 100%;
        background: var(--color-background);
      }
      .title {
        font-size: 96px;
        font-weight: var(--font-weight-heading);
        font-family: var(--font-family);
        color: var(--color-text);
        margin: 0;
        opacity: 0;
        animation: fadeInUp 0.8s ease-out forwards;
      }
      .subtitle {
        font-size: 32px;
        font-weight: var(--font-weight-body);
        font-family: var(--font-family);
        color: var(--color-text-muted);
        margin-top: 24px;
        opacity: 0;
        animation: fadeInUp 0.8s ease-out 0.3s forwards;
      }
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(40px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  },
  enterTransition: DEFAULT_TRANSITION,
  exitTransition: DEFAULT_TRANSITION,
}

// Empty frames array - AI will generate frames
export const DEFAULT_FRAMES: Frame[] = []

// Background audio for all templates
export const BACKGROUND_AUDIO_URL = "https://dl.espressif.com/dl/audio/gs-16b-2c-44100hz.mp3"

export const CANVAS_WIDTH = 1920
export const CANVAS_HEIGHT = 1080
export const ASPECT_RATIO = CANVAS_WIDTH / CANVAS_HEIGHT

export const MIN_FRAME_DURATION = 1
export const MAX_FRAME_DURATION = 30
export const DEFAULT_FRAME_DURATION = 3

export const FONT_FAMILIES: { value: FontFamily; label: string; style: string }[] = [
  { value: "geist", label: "Geist", style: "var(--font-geist-sans)" },
  { value: "inter", label: "Inter", style: "'Inter', sans-serif" },
  { value: "poppins", label: "Poppins", style: "'Poppins', sans-serif" },
  { value: "playfair", label: "Playfair Display", style: "'Playfair Display', serif" },
  { value: "space-grotesk", label: "Space Grotesk", style: "'Space Grotesk', sans-serif" },
  { value: "dm-sans", label: "DM Sans", style: "'DM Sans', sans-serif" },
]

export const FONT_WEIGHTS: { value: FontWeight; label: string; css: number }[] = [
  { value: "normal", label: "Normal", css: 400 },
  { value: "medium", label: "Medium", css: 500 },
  { value: "semibold", label: "Semibold", css: 600 },
  { value: "bold", label: "Bold", css: 700 },
  { value: "extrabold", label: "Extra Bold", css: 800 },
]

export function getFontFamily(family: FontFamily): string {
  return FONT_FAMILIES.find((f) => f.value === family)?.style || "var(--font-geist-sans)"
}

export function getFontWeight(weight: FontWeight): number {
  return FONT_WEIGHTS.find((w) => w.value === weight)?.css || 700
}
