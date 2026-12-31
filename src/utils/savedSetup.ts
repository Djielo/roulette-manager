// Derniers réglages de démarrage, gardés dans le navigateur
export interface SavedSetup {
  capital: number;
  duration: number;
  maxLoss: number;
  targetProfit: number;
  pendingMethods: string[];
  cyclicMode: boolean;
}

const KEY = "setup";

export const loadSetup = (): SavedSetup | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
};

export const saveSetup = (setup: SavedSetup) =>
  localStorage.setItem(KEY, JSON.stringify(setup));

export const clearSetup = () => localStorage.removeItem(KEY);
