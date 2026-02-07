"use client"

import React from "react"
import { ColorPalette } from "@/lib/types"

type GlassmorphicCardProps = {
  palette: ColorPalette
  children: React.ReactNode
  blur?: number
  borderOpacity?: number
  backgroundOpacity?: number
  glowColor?: string
  showGlow?: boolean
  className?: string
  style?: React.CSSProperties
}

export function GlassmorphicCard({
  palette,
  children,
  blur = 20,
  borderOpacity = 0.2,
  backgroundOpacity = 0.1,
  glowColor,
  showGlow = false,
  className = "",
  style = {},
}: GlassmorphicCardProps) {
  const isDarkBg = isBackgroundDark(palette.background)
  const bgColor = isDarkBg ? "255, 255, 255" : "0, 0, 0"
  const borderColor = isDarkBg ? "255, 255, 255" : "0, 0, 0"

  return (
    <div
      className={`glassmorphic-card relative ${className}`}
      style={{
        background: `rgba(${bgColor}, ${backgroundOpacity})`,
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        border: `1px solid rgba(${borderColor}, ${borderOpacity})`,
        boxShadow: showGlow && glowColor
          ? `0 0 40px ${glowColor}30, 0 8px 32px rgba(0, 0, 0, 0.2)`
          : `0 8px 32px rgba(0, 0, 0, 0.1), 0 2px 8px rgba(0, 0, 0, 0.05)`,
        ...style,
      }}
    >
      {/* Inner highlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(
            135deg,
            rgba(${bgColor}, ${borderOpacity * 0.5}) 0%,
            transparent 50%
          )`,
          borderRadius: "inherit",
        }}
      />
      {children}
    </div>
  )
}

function isBackgroundDark(hexColor: string): boolean {
  const hex = hexColor.replace("#", "")
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance < 0.5
}

type GlassCardVariant = "subtle" | "frosted" | "bold" | "neon"

type GlassCardProps = {
  palette: ColorPalette
  children: React.ReactNode
  variant?: GlassCardVariant
  className?: string
  style?: React.CSSProperties
}

export function GlassCard({
  palette,
  children,
  variant = "frosted",
  className = "",
  style = {},
}: GlassCardProps) {
  const variantProps: Record<GlassCardVariant, Partial<GlassmorphicCardProps>> = {
    subtle: {
      blur: 10,
      backgroundOpacity: 0.05,
      borderOpacity: 0.1,
      showGlow: false,
    },
    frosted: {
      blur: 20,
      backgroundOpacity: 0.1,
      borderOpacity: 0.2,
      showGlow: false,
    },
    bold: {
      blur: 30,
      backgroundOpacity: 0.15,
      borderOpacity: 0.3,
      showGlow: true,
      glowColor: palette.primary,
    },
    neon: {
      blur: 25,
      backgroundOpacity: 0.1,
      borderOpacity: 0.4,
      showGlow: true,
      glowColor: palette.primary,
    },
  }

  return (
    <GlassmorphicCard
      palette={palette}
      {...variantProps[variant]}
      className={className}
      style={style}
    >
      {children}
    </GlassmorphicCard>
  )
}
