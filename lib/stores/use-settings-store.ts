import { create } from "zustand";
import type { AppSettings } from "@/types/settings";
import { DEFAULT_SETTINGS } from "@/types/settings";
import { loadSettings, saveSettings } from "@/lib/storage/settings";

interface SettingsState extends AppSettings {
  init: () => void;
  update: (patch: Partial<AppSettings>) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  ...DEFAULT_SETTINGS,

  init: () => {
    const settings = loadSettings();
    set(settings);
  },

  update: (patch) => {
    set((state) => {
      const { init: _i, update: _u, ...current } = state as SettingsState;
      const next = { ...current, ...patch } as AppSettings;
      saveSettings(next);
      return patch;
    });
  },
}));
