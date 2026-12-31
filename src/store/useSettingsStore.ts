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

// Secondes à attendre avant la prochaine session (0 = possible tout de suite)
export const getWaitSeconds = (lastSessionEndTime: number | null): number => {
  if (!lastSessionEndTime) return 0;
  const end =
    lastSessionEndTime + useSettingsStore.getState().waitMinutes * 60000;
  return Math.max(0, Math.ceil((end - Date.now()) / 1000));
};
