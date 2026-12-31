// src/types/methods/chasse.ts

// Types pour l'état de la méthode Chasse
export interface ChasseMethodState {
  phase: "observation" | "play" | "finished"; // Phase actuelle de la méthode
  observationCount: number; // Nombre de tours d'observation effectués
  remainingObservationTours: number; // Tours d'observation restants
  remainingPlayTours: number; // Tours de jeu restants
  playCount: number; // Nombre de tours de jeu effectués
  numberCounts: Record<
    number,
    {
      // Suivi des numéros sortis
      count: number; // Nombre de fois sorti
      firstSeen: number; // Premier tour où il est apparu
    }
  >;
  selectedNumbers: number[]; // Numéros retenus pour le jeu (max 3)
  displayedNumbers: number[]; // Numéros à afficher dans l'interface (historique des numéros observés)
}

// Fonctions pour gérer la méthode
export const chasseActions = {
  // Analyse les 24 derniers numéros sortis
  analyzeHistory: (state: ChasseMethodState, history: number[]) => {
    const relevantHistory = history.slice(-24);
    state.observationCount = relevantHistory.length;
    state.remainingObservationTours = 24 - state.observationCount;

    relevantHistory.forEach((number, index) => {
      if (!state.numberCounts[number]) {
        state.numberCounts[number] = { count: 1, firstSeen: index };
        state.displayedNumbers.push(number);
      } else {
        state.numberCounts[number].count++;
      }
    });

    state.selectedNumbers = Object.entries(state.numberCounts)
      .filter(([, data]) => data.count === 2) // Uniquement les numéros sortis 2 fois
      .sort((a, b) => a[1].firstSeen - b[1].firstSeen) // Tri par ordre d'apparition
      .slice(0, 3) // Maximum 3 numéros
      .map(([number]) => parseInt(number));

    if (state.observationCount === 24) {
      if (state.selectedNumbers.length > 0) {
        state.phase = "play";
      } else {
        // Rien à jouer : on observe un tour de plus
        state.remainingObservationTours = 1;
      }
    }
  },
};
