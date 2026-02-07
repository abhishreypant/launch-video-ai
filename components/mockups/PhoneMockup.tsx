"use client"

import React from "react"
import { ColorPalette } from "@/lib/types"

type PhoneMockupProps = {
  palette: ColorPalette
  rotateX?: number
  rotateY?: number
  rotateZ?: number
  scale?: number
  screenshotUrl?: string
  className?: string
  showReflection?: boolean
}

export function PhoneMockup({
  palette,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  screenshotUrl,
  className = "",
  showReflection = true,
}: PhoneMockupProps) {
  return (
    <div
      className={`phone-mockup ${className}`}
      style={{
        transform: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Phone Frame */}
      <div
        className="phone-frame relative"
        style={{
          width: "280px",
          height: "580px",
          borderRadius: "48px",
          background: `linear-gradient(145deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)`,
          padding: "12px",
          boxShadow: `
            0 50px 100px -20px rgba(0, 0, 0, 0.5),
            0 30px 60px -30px rgba(0, 0, 0, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.1),
            inset 0 -1px 0 rgba(0, 0, 0, 0.2)
          `,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Side Buttons */}
        <div
          className="absolute -left-1 top-28"
          style={{
            width: "4px",
            height: "30px",
            background: "#2d2d2d",
            borderRadius: "2px",
          }}
        />
        <div
          className="absolute -left-1 top-44"
          style={{
            width: "4px",
            height: "60px",
            background: "#2d2d2d",
            borderRadius: "2px",
          }}
        />
        <div
          className="absolute -right-1 top-36"
          style={{
            width: "4px",
            height: "50px",
            background: "#2d2d2d",
            borderRadius: "2px",
          }}
        />

        {/* Screen Area */}
        <div
          className="phone-screen relative h-full w-full overflow-hidden"
          style={{
            borderRadius: "40px",
            background: palette.background,
          }}
        >
          {/* Dynamic Island */}
          <div
            className="dynamic-island absolute left-1/2 top-3 z-20 -translate-x-1/2"
            style={{
              width: "100px",
              height: "32px",
              background: "#000",
              borderRadius: "20px",
              boxShadow: "inset 0 -1px 2px rgba(255, 255, 255, 0.1)",
            }}
          >
            <div
              className="absolute right-4 top-1/2 -translate-y-1/2"
              style={{
                width: "10px",
                height: "10px",
                background: "#0a0a0a",
                borderRadius: "50%",
                boxShadow: "inset 0 1px 2px rgba(255, 255, 255, 0.1)",
              }}
            />
          </div>

          <img
            src={screenshotUrl || "https://placehold.co/256x556/1a1a1a/444444?text=App+Screenshot"}
            alt="App screenshot"
            className="h-full w-full object-cover"
          />

          {/* Glass Reflection Overlay */}
          {showReflection && (
            <div
              className="phone-reflection pointer-events-none absolute inset-0 z-10"
              style={{
                background: `linear-gradient(
                  135deg,
                  rgba(255, 255, 255, 0.15) 0%,
                  rgba(255, 255, 255, 0.05) 30%,
                  transparent 50%,
                  transparent 100%
                )`,
                borderRadius: "40px",
              }}
            />
          )}
        </div>

        {/* Home Indicator */}
        <div
          className="absolute bottom-4 left-1/2 -translate-x-1/2"
          style={{
            width: "120px",
            height: "5px",
            background: palette.text,
            opacity: 0.2,
            borderRadius: "3px",
          }}
        />
      </div>
    </div>
  )
}
