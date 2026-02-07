import { Composition } from "remotion"
import { MainComposition, MainCompositionProps, calculateTotalDurationInFrames } from "./compositions/MainComposition"
import { CANVAS_WIDTH, CANVAS_HEIGHT, FPS } from "./utils/timing"
import { DEFAULT_BRAND, DEFAULT_TRANSITION, EXAMPLE_FRAME } from "@/lib/constants"
import { Frame } from "@/lib/types"

// Example frames for preview/development
const exampleFrames: Frame[] = [
  {
    id: "frame-1",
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
          font-size: 120px;
          font-weight: var(--font-weight-heading);
          color: var(--color-text);
          opacity: 0;
          animation: fadeInUp 0.8s ease-out forwards;
        }
        .subtitle {
          font-size: 36px;
          font-weight: var(--font-weight-body);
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
  },
  {
    id: "frame-2",
    name: "Features",
    duration: 4,
    code: {
      html: `
        <div class="frame-content">
          <h2 class="heading">Powerful Features</h2>
          <div class="features">
            <div class="feature-card">
              <div class="icon">🚀</div>
              <h3>Fast</h3>
              <p>Lightning quick performance</p>
            </div>
            <div class="feature-card">
              <div class="icon">🎨</div>
              <h3>Beautiful</h3>
              <p>Stunning visual design</p>
            </div>
            <div class="feature-card">
              <div class="icon">🔒</div>
              <h3>Secure</h3>
              <p>Enterprise-grade security</p>
            </div>
          </div>
        </div>
      `,
      css: `
        .frame-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          padding: 80px;
          background: var(--color-background);
        }
        .heading {
          font-size: 72px;
          font-weight: var(--font-weight-heading);
          color: var(--color-text);
          margin-bottom: 60px;
          opacity: 0;
          animation: fadeIn 0.6s ease-out forwards;
        }
        .features {
          display: flex;
          gap: 40px;
        }
        .feature-card {
          background: var(--color-surface);
          border: 1px solid var(--color-border);
          border-radius: 24px;
          padding: 48px;
          text-align: center;
          width: 320px;
          opacity: 0;
          transform: translateY(30px);
        }
        .feature-card:nth-child(1) { animation: slideUp 0.6s ease-out 0.2s forwards; }
        .feature-card:nth-child(2) { animation: slideUp 0.6s ease-out 0.4s forwards; }
        .feature-card:nth-child(3) { animation: slideUp 0.6s ease-out 0.6s forwards; }
        .icon {
          font-size: 48px;
          margin-bottom: 16px;
        }
        .feature-card h3 {
          font-size: 28px;
          font-weight: var(--font-weight-heading);
          color: var(--color-primary);
          margin-bottom: 12px;
        }
        .feature-card p {
          font-size: 18px;
          color: var(--color-text-muted);
        }
        @keyframes fadeIn {
          to { opacity: 1; }
        }
        @keyframes slideUp {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `,
    },
    enterTransition: { type: "slide-up", duration: 0.5, easing: "ease-out" },
    exitTransition: { type: "fade", duration: 0.5, easing: "ease-out" },
  },
  {
    id: "frame-3",
    name: "Call to Action",
    duration: 3,
    code: {
      html: `
        <div class="frame-content">
          <h2 class="cta-title">Ready to get started?</h2>
          <button class="cta-button">Get Started Free</button>
          <p class="cta-note">No credit card required</p>
        </div>
      `,
      css: `
        .frame-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          background: var(--gradient-primary);
        }
        .cta-title {
          font-size: 80px;
          font-weight: var(--font-weight-heading);
          color: var(--color-text);
          margin-bottom: 48px;
          opacity: 0;
          animation: fadeInUp 0.8s ease-out forwards;
        }
        .cta-button {
          font-size: 24px;
          font-weight: 600;
          padding: 24px 64px;
          background: var(--color-text);
          color: var(--color-background);
          border: none;
          border-radius: 50px;
          cursor: pointer;
          opacity: 0;
          animation: fadeInUp 0.8s ease-out 0.3s forwards, pulse 2s ease-in-out 1.5s infinite;
        }
        .cta-note {
          font-size: 18px;
          color: var(--color-text-muted);
          margin-top: 24px;
          opacity: 0;
          animation: fadeIn 0.6s ease-out 0.6s forwards;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes fadeIn {
          to { opacity: 1; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `,
    },
    enterTransition: { type: "scale", duration: 0.5, easing: "ease-out-back" },
    exitTransition: { type: "fade", duration: 0.5, easing: "ease-out" },
  },
]

// Default brand for preview/development
const defaultBrand = DEFAULT_BRAND

// Calculate schema for input props
const defaultProps: MainCompositionProps = {
  brand: defaultBrand,
  frames: exampleFrames,
}

export const RemotionRoot: React.FC = () => {
  const totalDuration = calculateTotalDurationInFrames(defaultProps.frames, FPS)

  return (
    <>
      <Composition
        id="LaunchVideo"
        component={MainComposition}
        durationInFrames={Math.max(totalDuration, 1)}
        fps={FPS}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        defaultProps={defaultProps}
      />
    </>
  )
}
