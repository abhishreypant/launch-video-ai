import { create } from "zustand"
import { Brand, ColorPalette, EditorStore, Frame, Typography, VideoSettings } from "@/lib/types"
import { DEFAULT_BRAND, DEFAULT_FRAMES, DEFAULT_VIDEO_SETTINGS, DEFAULT_TRANSITION } from "@/lib/constants"

function generateId(): string {
  return `frame-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Simple defaults
const INITIAL_BRAND = DEFAULT_BRAND
const INITIAL_FRAMES = DEFAULT_FRAMES
const INITIAL_SETTINGS = DEFAULT_VIDEO_SETTINGS

export const useEditorStore = create<EditorStore>((set) => ({
  // State
  brand: INITIAL_BRAND,
  frames: INITIAL_FRAMES,
  activeFrameId: INITIAL_FRAMES[0]?.id ?? null,
  isPlaying: false,
  settings: INITIAL_SETTINGS,

  // Actions
  setBrand: (updates: Partial<Brand>) =>
    set((state) => ({
      brand: { ...state.brand, ...updates },
    })),

  setTypography: (updates: Partial<Typography>) =>
    set((state) => ({
      brand: {
        ...state.brand,
        typography: { ...state.brand.typography, ...updates },
      },
    })),

  setPalette: (updates: Partial<ColorPalette>) =>
    set((state) => ({
      brand: {
        ...state.brand,
        palette: { ...state.brand.palette, ...updates },
      },
    })),

  setFullPalette: (palette: ColorPalette) =>
    set((state) => ({
      brand: {
        ...state.brand,
        palette,
      },
    })),

  setSettings: (updates: Partial<VideoSettings>) =>
    set((state) => ({
      settings: { ...state.settings, ...updates },
    })),

  // Add a new frame (AI-generated content passed in)
  addFrame: (frameData: Omit<Frame, "id">) =>
    set((state) => {
      const newFrame: Frame = {
        id: generateId(),
        ...frameData,
      }
      return {
        frames: [...state.frames, newFrame],
        activeFrameId: newFrame.id,
      }
    }),

  updateFrame: (id: string, updates: Partial<Frame>) =>
    set((state) => ({
      frames: state.frames.map((frame) =>
        frame.id === id ? { ...frame, ...updates } : frame
      ),
    })),

  removeFrame: (id: string) =>
    set((state) => {
      const newFrames = state.frames.filter((frame) => frame.id !== id)
      const newActiveId =
        state.activeFrameId === id
          ? newFrames[0]?.id ?? null
          : state.activeFrameId
      return {
        frames: newFrames,
        activeFrameId: newActiveId,
      }
    }),

  setActiveFrame: (id: string | null) =>
    set({ activeFrameId: id }),

  reorderFrames: (frames: Frame[]) =>
    set({ frames }),

  play: () =>
    set({ isPlaying: true }),

  pause: () =>
    set({ isPlaying: false }),
}))
