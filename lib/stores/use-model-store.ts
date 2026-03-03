import { create } from "zustand";
import type { ModelStatus } from "@/types/settings";

interface ModelState {
  textGenStatus: ModelStatus;
  sttStatus: ModelStatus;
  ttsStatus: ModelStatus;
  isWebGpu: boolean;
  isMobile: boolean;
  downloadProgress: number; // 0-100

  setTextGenStatus: (status: ModelStatus) => void;
  setSttStatus: (status: ModelStatus) => void;
  setTtsStatus: (status: ModelStatus) => void;
  setWebGpu: (enabled: boolean) => void;
  setIsMobile: (mobile: boolean) => void;
  setDownloadProgress: (progress: number) => void;
}

export const useModelStore = create<ModelState>((set) => ({
  textGenStatus: "idle",
  sttStatus: "idle",
  ttsStatus: "idle",
  isWebGpu: false,
  isMobile: false,
  downloadProgress: 0,

  setTextGenStatus: (status) => set({ textGenStatus: status }),
  setSttStatus: (status) => set({ sttStatus: status }),
  setTtsStatus: (status) => set({ ttsStatus: status }),
  setWebGpu: (enabled) => set({ isWebGpu: enabled }),
  setIsMobile: (mobile) => set({ isMobile: mobile }),
  setDownloadProgress: (progress) => set({ downloadProgress: progress }),
}));
