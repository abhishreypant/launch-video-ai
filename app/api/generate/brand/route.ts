import { NextRequest, NextResponse } from "next/server"
import { Brand, ColorPalette, Typography, FontFamily, FontWeight } from "@/lib/types"
import { ScrapedData } from "@/lib/scraper"
import { createPalette, createLightPalette } from "@/lib/constants"

type GenerateBrandRequestBody = {
  scrapedData: ScrapedData
  options?: {
    preferDarkMode?: boolean
    fontStyle?: "modern" | "classic" | "bold" | "minimal"
  }
}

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
  return `#${((1 << 24) | (R << 16) | (G << 8) | B).toString(16).slice(1).toUpperCase()}`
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

function pickBestColor(colors: string[], fallback: string): string {
  if (colors.length === 0) return fallback
  return colors[0]
}

function selectTypography(fontStyle: string): Typography {
  const styles: Record<string, Typography> = {
    modern: {
      fontFamily: "inter" as FontFamily,
      headingWeight: "semibold" as FontWeight,
      bodyWeight: "normal" as FontWeight,
    },
    classic: {
      fontFamily: "playfair" as FontFamily,
      headingWeight: "normal" as FontWeight,
      bodyWeight: "normal" as FontWeight,
    },
    bold: {
      fontFamily: "space-grotesk" as FontFamily,
      headingWeight: "bold" as FontWeight,
      bodyWeight: "medium" as FontWeight,
    },
    minimal: {
      fontFamily: "dm-sans" as FontFamily,
      headingWeight: "medium" as FontWeight,
      bodyWeight: "normal" as FontWeight,
    },
  }

  return styles[fontStyle] || styles.modern
}

function buildPalette(
  scrapedColors: ScrapedData["colors"],
  themeColor: string,
  preferDarkMode: boolean
): ColorPalette {
  // Determine primary color
  let primary = pickBestColor(scrapedColors.primary, "#6366F1")
  if (themeColor && themeColor.startsWith("#")) {
    primary = themeColor.toUpperCase()
  }

  // Pick secondary and tertiary from primary/accent colors
  const secondary = pickBestColor(
    scrapedColors.primary.filter((c) => c !== primary),
    pickBestColor(scrapedColors.accent, "#EC4899")
  )

  const tertiary = pickBestColor(
    scrapedColors.accent.filter((c) => c !== secondary),
    "#8B5CF6"
  )

  const accent = pickBestColor(
    scrapedColors.accent.filter((c) => c !== tertiary && c !== secondary),
    "#10B981"
  )

  // Determine background
  let background: string
  if (preferDarkMode) {
    background = pickBestColor(
      scrapedColors.text.filter((c) => getLuminance(c) < 0.15),
      "#0F0F1A"
    )
  } else {
    background = pickBestColor(
      scrapedColors.background.filter((c) => getLuminance(c) > 0.85),
      "#FFFFFF"
    )
  }

  const isDark = getLuminance(background) < 0.5

  if (isDark) {
    return {
      primary,
      secondary,
      tertiary,
      accent,
      background,
      backgroundAlt: adjustBrightness(background, 10),
      surface: adjustBrightness(background, 15),
      overlay: hexToRgba(background, 0.8),
      text: "#FFFFFF",
      textMuted: "rgba(255, 255, 255, 0.6)",
      textOnPrimary: getContrastText(primary),
      textOnSecondary: getContrastText(secondary),
      border: "rgba(255, 255, 255, 0.1)",
      divider: "rgba(255, 255, 255, 0.05)",
      glow: hexToRgba(primary, 0.4),
      gradientPrimary: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
      gradientSecondary: `linear-gradient(135deg, ${secondary} 0%, ${tertiary} 100%)`,
    }
  } else {
    return {
      primary,
      secondary,
      tertiary,
      accent,
      background,
      backgroundAlt: adjustBrightness(background, -5),
      surface: adjustBrightness(background, -8),
      overlay: hexToRgba(background, 0.9),
      text: "#0A0A0A",
      textMuted: "rgba(10, 10, 10, 0.6)",
      textOnPrimary: getContrastText(primary),
      textOnSecondary: getContrastText(secondary),
      border: "rgba(0, 0, 0, 0.1)",
      divider: "rgba(0, 0, 0, 0.05)",
      glow: hexToRgba(primary, 0.3),
      gradientPrimary: `linear-gradient(135deg, ${primary} 0%, ${secondary} 100%)`,
      gradientSecondary: `linear-gradient(135deg, ${secondary} 0%, ${tertiary} 100%)`,
    }
  }
}

/**
 * API endpoint to generate a Brand config from scraped data
 *
 * POST /api/generate/brand
 * Body: { scrapedData: ScrapedData, options?: { preferDarkMode, fontStyle } }
 * Returns: Brand object ready for use in video generation
 */
export async function POST(request: NextRequest) {
  try {
    const body: GenerateBrandRequestBody = await request.json()
    const { scrapedData, options = {} } = body

    if (!scrapedData) {
      return NextResponse.json(
        { error: "scrapedData is required" },
        { status: 400 }
      )
    }

    const { preferDarkMode = true, fontStyle = "modern" } = options

    // Build the brand config
    const palette = buildPalette(
      scrapedData.colors,
      scrapedData.meta.themeColor,
      preferDarkMode
    )

    const typography = selectTypography(fontStyle)

    const brand: Brand = {
      name: scrapedData.brand.name,
      logoUrl: scrapedData.brand.logoUrl,
      palette,
      typography,
    }

    return NextResponse.json({
      success: true,
      brand,
      meta: {
        sourceDomain: scrapedData.brand.domain,
        extractedColors: scrapedData.colors,
        isDarkMode: preferDarkMode,
        fontStyle,
      },
    })
  } catch (error) {
    console.error("Generate brand error:", error)
    return NextResponse.json(
      {
        error: "Failed to generate brand config",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    description: "POST to this endpoint with { scrapedData, options } to generate a Brand config",
    example: {
      scrapedData: "ScrapedData object from /api/scrape",
      options: {
        preferDarkMode: true,
        fontStyle: "modern | classic | bold | minimal",
      },
    },
  })
}
