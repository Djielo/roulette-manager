export interface GameSettings {
  initialCapital: string | number;
  currentCapital: string | number;
  betUnit: number;
  maxLoss: number;
  targetProfit: number;
  timer: number;
  isCyclicMode: boolean;
}

export interface SessionStats {
  profit: number;
  profitPercentage: number;
  totalSpins: number;
  methodStats: Record<string, MethodStats>;
}

// Bilan des parties terminées d'une méthode
export interface MethodStats {
  wins: number;
  losses: number;
  draws: number;
  profit: number;
}

export interface MethodCapital {
  initial: number      // Capital reçu du manager
  current: number      // Capital évolutif de la méthode
  stake: number        // Mises posées, en attente du prochain numéro
}
