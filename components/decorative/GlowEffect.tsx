"use client"

import React from "react"
import { ColorPalette } from "@/lib/types"

type GlowPosition = "center" | "top" | "bottom" | "left" | "right" | "top-left" | "top-right" | "bottom-left" | "bottom-right"
type GlowIntensity = "subtle" | "medium" | "strong"
type GlowColor = "primary" | "secondary" | "tertiary" | "accent" | "custom"

type GlowEffectProps = {
  palette: ColorPalette
  position?: GlowPosition
  intensity?: GlowIntensity
  color?: GlowColor
  customColor?: string
  size?: number
  className?: string
  blur?: number
}

const POSITION_MAP: Record<GlowPosition, { x: string; y: string }> = {
  center: { x: "50%", y: "50%" },
  top: { x: "50%", y: "0%" },
  bottom: { x: "50%", y: "100%" },
  left: { x: "0%", y: "50%" },
  right: { x: "100%", y: "50%" },
  "top-left": { x: "0%", y: "0%" },
  "top-right": { x: "100%", y: "0%" },
  "bottom-left": { x: "0%", y: "100%" },
  "bottom-right": { x: "100%", y: "100%" },
}

const INTENSITY_MAP: Record<GlowIntensity, number> = {
  subtle: 0.15,
  medium: 0.3,
  strong: 0.5,
}

export function GlowEffect({
  palette,
  position = "center",
  intensity = "medium",
  color = "primary",
  customColor,
  size = 600,
  className = "",
  blur = 120,
}: GlowEffectProps) {
  const pos = POSITION_MAP[position]
  const opacity = INTENSITY_MAP[intensity]

  const glowColor =
    color === "custom" && customColor
      ? customColor
      : color === "primary"
      ? palette.primary
      : color === "secondary"
      ? palette.secondary
      : color === "tertiary"
      ? palette.tertiary
      : palette.accent

  return (
    <div
      className={`glow-effect pointer-events-none absolute ${className}`}
      style={{
        left: pos.x,
        top: pos.y,
        width: `${size}px`,
        height: `${size}px`,
        transform: "translate(-50%, -50%)",
        background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
        opacity,
        filter: `blur(${blur}px)`,
      }}
    />
  )
}

type MultiGlowProps = {
  palette: ColorPalette
  variant?: "dramatic" | "ambient" | "focused" | "corner"
  className?: string
}

export function MultiGlow({ palette, variant = "dramatic", className = "" }: MultiGlowProps) {
  if (variant === "dramatic") {
    return (
      <div className={`multi-glow pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        <GlowEffect palette={palette} position="center" intensity="strong" color="primary" size={800} />
        <GlowEffect palette={palette} position="bottom-right" intensity="medium" color="secondary" size={500} />
        <GlowEffect palette={palette} position="top-left" intensity="subtle" color="tertiary" size={400} />
      </div>
    )
  }

  if (variant === "ambient") {
    return (
      <div className={`multi-glow pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        <GlowEffect palette={palette} position="top" intensity="subtle" color="primary" size={600} />
        <GlowEffect palette={palette} position="bottom" intensity="subtle" color="secondary" size={600} />
      </div>
    )
  }

  if (variant === "focused") {
    return (
      <div className={`multi-glow pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        <GlowEffect palette={palette} position="center" intensity="strong" color="primary" size={500} blur={80} />
      </div>
    )
  }

  if (variant === "corner") {
    return (
      <div className={`multi-glow pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        <GlowEffect palette={palette} position="top-right" intensity="medium" color="primary" size={400} />
        <GlowEffect palette={palette} position="bottom-left" intensity="medium" color="secondary" size={400} />
      </div>
    )
  }

  return null
}
