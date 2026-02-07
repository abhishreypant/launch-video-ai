import React from "react"
import { Sequence, staticFile } from "remotion"
import { Brand, ColorPalette, Typography } from "@/lib/types"
import { getFontFamily, getFontWeight, FONT_FAMILIES } from "@/lib/constants"

type ThemeProviderProps = {
  brand: Brand
  children: React.ReactNode
}

function paletteToCSS(palette: ColorPalette): React.CSSProperties {
  return {
    "--color-primary": palette.primary,
    "--color-secondary": palette.secondary,
    "--color-tertiary": palette.tertiary,
    "--color-accent": palette.accent,
    "--color-background": palette.background,
    "--color-background-alt": palette.backgroundAlt,
    "--color-surface": palette.surface,
    "--color-overlay": palette.overlay,
    "--color-text": palette.text,
    "--color-text-muted": palette.textMuted,
    "--color-text-on-primary": palette.textOnPrimary,
    "--color-text-on-secondary": palette.textOnSecondary,
    "--color-border": palette.border,
    "--color-divider": palette.divider,
    "--color-glow": palette.glow,
    "--gradient-primary": palette.gradientPrimary,
    "--gradient-secondary": palette.gradientSecondary,
  } as React.CSSProperties
}

function typographyToCSS(typography: Typography): React.CSSProperties {
  const fontFamily = getFontFamily(typography.fontFamily)
  const headingWeight = getFontWeight(typography.headingWeight)
  const bodyWeight = getFontWeight(typography.bodyWeight)

  return {
    "--font-family": fontFamily,
    "--font-weight-heading": headingWeight,
    "--font-weight-body": bodyWeight,
  } as React.CSSProperties
}

// Google Fonts CSS import URLs
const GOOGLE_FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap"

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  brand,
  children,
}) => {
  const paletteStyles = paletteToCSS(brand.palette)
  const typographyStyles = typographyToCSS(brand.typography)

  return (
    <>
      <style>
        {`
          @import url('${GOOGLE_FONTS_URL}');

          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          .text-heading {
            font-weight: var(--font-weight-heading);
            color: var(--color-text);
            letter-spacing: -0.02em;
          }

          .text-body {
            font-weight: var(--font-weight-body);
            color: var(--color-text-muted);
          }

          .preserve-3d {
            transform-style: preserve-3d;
          }
        `}
      </style>
      <div
        style={{
          width: 1920,
          height: 1080,
          position: "relative",
          overflow: "hidden",
          fontFamily: "var(--font-family)",
          ...paletteStyles,
          ...typographyStyles,
        }}
      >
        {children}
      </div>
    </>
  )
}
