import { create } from "zustand";

export const useAppStore = create((set) => ({
  // Format toggle: 'ply' by default; 'splat' optional
  format: "ply",
  setFormat: (format) => set({ format }),

  // Checkpoints
  checkpoints: [],
  index: 0,
  setCheckpoints: (checkpoints) => set({ checkpoints }),
  setIndex: (index) => set({ index }),
  nextCheckpoint: () =>
    set((s) => ({ index: (s.index + 1) % s.checkpoints.length })),
  prevCheckpoint: () =>
    set((s) => ({
      index: (s.index - 1 + s.checkpoints.length) % s.checkpoints.length,
    })),
}));
