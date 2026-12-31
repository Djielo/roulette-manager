import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsStore {
  waitMinutes: number; // Attente entre deux sessions (0 = aucune)
  setWaitMinutes: (value: number) => void;
}

// Paramètres gardés dans le navigateur
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      waitMinutes: 60,
      setWaitMinutes: (waitMinutes) => set({ waitMinutes }),
    }),
    { name: "settings" }
  )
);
