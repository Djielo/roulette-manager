import { Martingale, RiskLevel } from "../types/methodsTypes";

// Multiplicateurs de la mise de base, palier par palier, communs aux méthodes
// qui se règlent avec une martingale et un niveau de risque
export const MULTIPLIERS: Record<RiskLevel, Record<Martingale, number[]>> = {
  bas: {
    progressive: [1, 2, 3, 4, 5],
    classique: [1, 2, 4, 8, 16],
    dalembert: [1, 2, 3, 4, 5],
  },
  moyen: {
    progressive: [1, 3, 6, 9, 12],
    classique: [1, 2, 4, 8, 16],
    dalembert: [1, 2, 4, 6, 8],
  },
  haut: {
    progressive: [1, 4, 8, 12, 16],
    classique: [1, 3, 9, 27, 81],
    dalembert: [1, 3, 6, 9, 12],
  },
};
