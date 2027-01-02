// Une mise posée sur le tapis pour le prochain numéro
export type Bet = { amount: number } & (
  | {
      type:
        | "number"
        | "cheval" // Deux numéros de deux rangées voisines (1-4)
        | "chevalRangee" // Deux numéros de la même rangée (1-2), ou 0-2
        | "transversale"
        | "carre"
        | "sixain"
        | "dozen"
        | "column";
      value: number; // Plus petit numéro ; sixain de 1 à 6, douzaine et colonne de 1 à 3
    }
  | { type: "simple"; value: "ROUGE" | "IMPAIR" } // Texte de la case du tapis
);

// Ce que chaque méthode doit savoir faire ; le reste est commun à toutes
export interface MethodEngine {
  start: () => void; // S'appuie sur l'historique déjà sorti
  getBets: () => Bet[]; // Mises du prochain tour, vide en observation
  next: (number: number) => void; // Un numéro vient de sortir
  observe: () => void; // Un numéro est sorti sans être joué
  getMaxBets: () => number; // Emplacements à couvrir au maximum par tour
  isEuropeanOnly?: boolean; // Ne se joue pas sur la table américaine
  isReady?: () => boolean; // Semi-automatique : peut se lancer
  getTarget?: () => number; // Gain minimum, en euros ; sinon le moindre suffit
  isFinished?: () => boolean; // Fin propre à la méthode, même sans bénéfice
}
