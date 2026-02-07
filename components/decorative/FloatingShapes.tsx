"use client"

import React, { useMemo } from "react"
import { ColorPalette } from "@/lib/types"

type FloatingShapesVariant = "orbs" | "particles" | "geometric" | "lines"
type FloatingShapesDensity = "low" | "medium" | "high"

type FloatingShapesProps = {
  palette: ColorPalette
  variant?: FloatingShapesVariant
  density?: FloatingShapesDensity
  className?: string
}

const DENSITY_COUNTS = {
  low: 8,
  medium: 16,
  high: 24,
}

export function FloatingShapes({
  palette,
  variant = "orbs",
  density = "medium",
  className = "",
}: FloatingShapesProps) {
  const count = DENSITY_COUNTS[density]
  const colors = [palette.primary, palette.secondary, palette.tertiary, palette.accent]

  const shapes = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const color = colors[i % colors.length]
      const size = variant === "particles" ? 4 + Math.random() * 8 : 60 + Math.random() * 200
      const x = Math.random() * 100
      const y = Math.random() * 100
      const delay = Math.random() * 5
      const duration = 15 + Math.random() * 20

      return { id: i, color, size, x, y, delay, duration }
    })
  }, [count, colors, variant])

  if (variant === "orbs") {
    return (
      <div className={`floating-shapes floating-orbs pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        {shapes.map((shape) => (
          <div
            key={shape.id}
            className="floating-orb absolute rounded-full"
            style={{
              width: `${shape.size}px`,
              height: `${shape.size}px`,
              left: `${shape.x}%`,
              top: `${shape.y}%`,
              background: `radial-gradient(circle at 30% 30%, ${shape.color}40, ${shape.color}10, transparent 70%)`,
              filter: "blur(40px)",
              opacity: 0.6,
              animation: `floatOrb ${shape.duration}s ease-in-out ${shape.delay}s infinite`,
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}
        <style jsx>{`
          @keyframes floatOrb {
            0%, 100% {
              transform: translate(-50%, -50%) translateY(0) scale(1);
            }
            33% {
              transform: translate(-50%, -50%) translateY(-20px) scale(1.05);
            }
            66% {
              transform: translate(-50%, -50%) translateY(10px) scale(0.95);
            }
          }
        `}</style>
      </div>
    )
  }

  if (variant === "particles") {
    return (
      <div className={`floating-shapes floating-particles pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        {shapes.map((shape) => (
          <div
            key={shape.id}
            className="floating-particle absolute rounded-full"
            style={{
              width: `${shape.size}px`,
              height: `${shape.size}px`,
              left: `${shape.x}%`,
              top: `${shape.y}%`,
              background: shape.color,
              opacity: 0.4 + Math.random() * 0.4,
              animation: `floatParticle ${shape.duration}s ease-in-out ${shape.delay}s infinite`,
              transform: "translate(-50%, -50%)",
            }}
          />
        ))}
        <style jsx>{`
          @keyframes floatParticle {
            0%, 100% {
              transform: translate(-50%, -50%) translateY(0);
              opacity: 0.4;
            }
            50% {
              transform: translate(-50%, -50%) translateY(-30px);
              opacity: 0.8;
            }
          }
        `}</style>
      </div>
    )
  }

  if (variant === "geometric") {
    return (
      <div className={`floating-shapes floating-geometric pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        {shapes.map((shape, i) => {
          const isRing = i % 3 === 0
          const isSquare = i % 3 === 1
          const rotation = Math.random() * 360

          return (
            <div
              key={shape.id}
              className="floating-geo absolute"
              style={{
                width: `${shape.size / 2}px`,
                height: `${shape.size / 2}px`,
                left: `${shape.x}%`,
                top: `${shape.y}%`,
                border: isRing ? `2px solid ${shape.color}40` : "none",
                borderRadius: isRing ? "50%" : isSquare ? "8px" : "50%",
                background: isRing ? "transparent" : isSquare ? `${shape.color}15` : `${shape.color}20`,
                opacity: 0.5,
                animation: `floatGeo ${shape.duration}s ease-in-out ${shape.delay}s infinite`,
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
              }}
            />
          )
        })}
        <style jsx>{`
          @keyframes floatGeo {
            0%, 100% {
              transform: translate(-50%, -50%) rotate(0deg) scale(1);
            }
            50% {
              transform: translate(-50%, -50%) rotate(180deg) scale(1.1);
            }
          }
        `}</style>
      </div>
    )
  }

  if (variant === "lines") {
    return (
      <div className={`floating-shapes floating-lines pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
        {shapes.slice(0, count / 2).map((shape, i) => {
          const angle = (i / (count / 2)) * 180
          const length = 100 + Math.random() * 300

          return (
            <div
              key={shape.id}
              className="floating-line absolute"
              style={{
                width: `${length}px`,
                height: "1px",
                left: `${shape.x}%`,
                top: `${shape.y}%`,
                background: `linear-gradient(90deg, transparent, ${shape.color}30, transparent)`,
                opacity: 0.4,
                animation: `floatLine ${shape.duration}s ease-in-out ${shape.delay}s infinite`,
                transform: `translate(-50%, -50%) rotate(${angle}deg)`,
              }}
            />
          )
        })}
        <style jsx>{`
          @keyframes floatLine {
            0%, 100% {
              opacity: 0.2;
              transform: translate(-50%, -50%) rotate(var(--rotation)) scaleX(0.8);
            }
            50% {
              opacity: 0.5;
              transform: translate(-50%, -50%) rotate(var(--rotation)) scaleX(1.2);
            }
          }
        `}</style>
      </div>
    )
  }

  return null
}
