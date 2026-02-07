"use client"

import React from "react"
import { ColorPalette } from "@/lib/types"

type LaptopMockupProps = {
  palette: ColorPalette
  rotateX?: number
  rotateY?: number
  rotateZ?: number
  scale?: number
  screenshotUrl?: string
  className?: string
  showReflection?: boolean
}

export function LaptopMockup({
  palette,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  screenshotUrl,
  className = "",
  showReflection = true,
}: LaptopMockupProps) {
  return (
    <div
      className={`laptop-mockup ${className}`}
      style={{
        transform: `perspective(1500px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Screen Lid */}
      <div
        className="laptop-screen relative"
        style={{
          width: "640px",
          height: "400px",
          borderRadius: "20px 20px 0 0",
          background: `linear-gradient(180deg, #2d2d2d 0%, #1a1a1a 100%)`,
          padding: "16px 16px 24px 16px",
          boxShadow: `
            0 -20px 60px -20px rgba(0, 0, 0, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.1)
          `,
          transformStyle: "preserve-3d",
          transformOrigin: "bottom center",
        }}
      >
        {/* Camera */}
        <div
          className="absolute left-1/2 top-2 -translate-x-1/2"
          style={{
            width: "8px",
            height: "8px",
            background: "#1a1a1a",
            borderRadius: "50%",
            boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.1)",
          }}
        />

        {/* Screen Display */}
        <div
          className="laptop-display relative h-full w-full overflow-hidden"
          style={{
            borderRadius: "8px",
            background: palette.background,
          }}
        >
          <img
            src={screenshotUrl || "https://placehold.co/608x352/1a1a1a/444444?text=Dashboard+Screenshot"}
            alt="App screenshot"
            className="h-full w-full object-cover"
          />

          {/* Glass Reflection Overlay */}
          {showReflection && (
            <div
              className="laptop-reflection pointer-events-none absolute inset-0"
              style={{
                background: `linear-gradient(
                  140deg,
                  rgba(255, 255, 255, 0.12) 0%,
                  rgba(255, 255, 255, 0.03) 25%,
                  transparent 45%,
                  transparent 100%
                )`,
                borderRadius: "8px",
              }}
            />
          )}
        </div>
      </div>

      {/* Hinge */}
      <div
        className="laptop-hinge mx-auto"
        style={{
          width: "660px",
          height: "12px",
          background: "linear-gradient(180deg, #1a1a1a 0%, #0d0d0d 100%)",
          borderRadius: "0 0 4px 4px",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
        }}
      />

      {/* Keyboard Base */}
      <div
        className="laptop-base relative mx-auto"
        style={{
          width: "700px",
          height: "24px",
          background: "linear-gradient(180deg, #2d2d2d 0%, #1a1a1a 100%)",
          borderRadius: "0 0 12px 12px",
          boxShadow: `
            0 20px 40px -10px rgba(0, 0, 0, 0.4),
            inset 0 1px 0 rgba(255, 255, 255, 0.05)
          `,
          transformStyle: "preserve-3d",
          transform: "rotateX(-10deg)",
          transformOrigin: "top center",
        }}
      >
        {/* Trackpad Indicator */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: "120px",
            height: "8px",
            background: "#1a1a1a",
            borderRadius: "4px",
          }}
        />
      </div>
    </div>
  )
}
