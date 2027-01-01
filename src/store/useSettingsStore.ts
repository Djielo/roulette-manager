import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsStore {
  waitMinutes: number; // Attente entre deux sessions (0 = aucune)
  setWaitMinutes: (value: number) => void;
  messageSeconds: number; // Durée d'affichage des messages d'information
  setMessageSeconds: (value: number) => void;
  doubleZero: boolean; // Table à deux zéros (0 et 00), sinon un seul 0
  setDoubleZero: (value: boolean) => void;
}

// Paramètres gardés dans le navigateur
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      waitMinutes: 60,
      setWaitMinutes: (waitMinutes) => set({ waitMinutes }),
      messageSeconds: 6,
      setMessageSeconds: (messageSeconds) => set({ messageSeconds }),
      doubleZero: true,
      setDoubleZero: (doubleZero) => set({ doubleZero }),
    }),
    { name: "settings" }
  )
);

// Nom du type de table
export const getTableName = (doubleZero: boolean) =>
  doubleZero ? "Américaine" : "Européenne";

// Zéros présents sur la table (37 = 00)
export const getZeros = (doubleZero: boolean): number[] =>
  doubleZero ? [0, 37] : [0];

// Secondes à attendre avant la prochaine session (0 = possible tout de suite)
export const getWaitSeconds = (lastSessionEndTime: number | null): number => {
  if (!lastSessionEndTime) return 0;
  const end =
    lastSessionEndTime + useSettingsStore.getState().waitMinutes * 60000;
  return Math.max(0, Math.ceil((end - Date.now()) / 1000));
};
