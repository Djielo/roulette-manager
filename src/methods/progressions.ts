import { Martingale, RiskLevel } from "../types/methodsTypes";

// Multiplicateurs de la mise de base, palier par palier, communs aux méthodes
// qui se règlent avec une martingale et un niveau de risque. Le dernier palier
// est ensuite conservé.
export const MULTIPLIERS: Record<RiskLevel, Record<Martingale, number[]>> = {
  bas: {
    progressive: [1, 2, 3, 4],
    classique: [1, 2, 4, 8],
    dalembert: [1, 2, 3, 4],
  },
  moyen: {
    progressive: [1, 3, 6, 9],
    classique: [1, 2, 4, 8],
    dalembert: [1, 2, 4, 6],
  },
  haut: {
    progressive: [1, 4, 8, 12],
    classique: [1, 3, 9, 27],
    dalembert: [1, 3, 6, 9],
  },
};
