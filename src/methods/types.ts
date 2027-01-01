// Une mise posée sur le tapis pour le prochain numéro
export interface Bet {
  type: "number" | "cheval" | "sixain" | "dozen" | "column";
  value: number; // Numéro (le plus petit pour un cheval), sixain (1 à 6), douzaine ou colonne (1 à 3)
  amount: number;
}

// Ce que chaque méthode doit savoir faire ; le reste est commun à toutes
export interface MethodEngine {
  start: () => void; // S'appuie sur l'historique déjà sorti
  getBets: () => Bet[]; // Mises du prochain tour, vide en observation
  next: (number: number) => void; // Un numéro vient de sortir
  observe: () => void; // Un numéro est sorti sans être joué
  getMaxBets: () => number; // Emplacements à couvrir au maximum par tour
  getTarget?: () => number; // Bénéfice à atteindre ; sinon le moindre suffit
  isFinished?: () => boolean; // Fin propre à la méthode, même sans bénéfice
}
