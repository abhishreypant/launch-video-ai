"use client"

import { useMemo } from "react"
import { Frame, Brand } from "@/lib/types"
import { getFontFamily, getFontWeight, CANVAS_WIDTH, CANVAS_HEIGHT } from "@/lib/constants"

type FrameRendererProps = {
  frame: Frame
  brand: Brand
}

export function FrameRenderer({ frame, brand }: FrameRendererProps) {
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

  // Combine all CSS with scoping
  const fullCss = useMemo(() => `
    ${cssVariables}

    .frame-renderer-container * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    .frame-renderer-container {
      width: 100%;
      height: 100%;
      position: relative;
      overflow: hidden;
      font-family: var(--font-family);
      background: var(--color-background);
    }

    ${frame.code.css}
  `, [cssVariables, frame.code.css])

  return (
    <div
      className="w-full h-full relative"
      style={{ aspectRatio: `${CANVAS_WIDTH}/${CANVAS_HEIGHT}` }}
    >
      <style dangerouslySetInnerHTML={{ __html: fullCss }} />
      <div
        className="frame-renderer-container"
        dangerouslySetInnerHTML={{ __html: frame.code.html }}
      />
    </div>
  )
}

// Empty state when no frames
export function EmptyFrameState() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-muted/20 text-muted-foreground">
      <div className="text-center">
        <p className="text-lg font-medium">No frames yet</p>
        <p className="text-sm">Generate frames with AI to get started</p>
      </div>
    </div>
  )
}
