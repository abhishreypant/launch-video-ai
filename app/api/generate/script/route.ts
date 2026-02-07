import { NextRequest, NextResponse } from "next/server"
import { Frame } from "@/lib/types"
import { DEFAULT_TRANSITION } from "@/lib/constants"

// This API route will be reimplemented to use AI for generating frame code
// For now, it returns a stub response

type GenerateScriptRequestBody = {
  prompt: string
  options?: {
    style?: string
    frameCount?: number
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: GenerateScriptRequestBody = await request.json()

    // Stub: Return example frames
    // TODO: Implement AI generation of frame HTML/CSS
    const frames: Frame[] = [
      {
        id: "frame-1",
        name: "Introduction",
        duration: 3,
        code: {
          html: `
            <div class="frame-content">
              <h1 class="title">Coming Soon</h1>
              <p class="subtitle">AI-generated frames will appear here</p>
            </div>
          `,
          css: `
            .frame-content {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              height: 100%;
              background: var(--color-background);
            }
            .title {
              font-size: 96px;
              font-weight: var(--font-weight-heading);
              color: var(--color-text);
              opacity: 0;
              animation: fadeIn 0.8s ease-out forwards;
            }
            .subtitle {
              font-size: 32px;
              color: var(--color-text-muted);
              margin-top: 24px;
              opacity: 0;
              animation: fadeIn 0.8s ease-out 0.3s forwards;
            }
            @keyframes fadeIn {
              to { opacity: 1; }
            }
          `,
        },
        enterTransition: DEFAULT_TRANSITION,
        exitTransition: DEFAULT_TRANSITION,
      },
    ]

    return NextResponse.json({
      success: true,
      frames,
      message: "Frame generation API is being rebuilt for AI-generated content",
    })
  } catch (error) {
    console.error("Generate script error:", error)
    return NextResponse.json(
      { success: false, error: "Failed to generate script" },
      { status: 500 }
    )
  }
}
