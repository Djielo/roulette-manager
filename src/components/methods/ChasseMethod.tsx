import { FC } from "react";
import { useChasseStore } from "../../store/useChasseStore";
import { formatRouletteNumber } from "../../utils/rouletteUtils";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";

// Affichage seul : le déroulement est géré dans useMethodManagerStore
const ChasseMethod: FC<PanelProps> = ({ compact }) => {
  const {
    phase,
    remainingObservationTours,
    remainingPlayTours,
    numberCounts,
    selectedNumbers,
    displayedNumbers,
  } = useChasseStore((state) => state.chasseState);

  // Helper pour obtenir la couleur du bouton selon le nombre de sorties
  const getButtonColor = (number: number) => {
    const count = numberCounts[number]?.count || 0;
    if (count < 2) return "bg-white text-black";
    if (count === 2) return "bg-green-400 text-black font-bold";
    return "bg-red-500 text-black font-bold";
  };

  // Détermine les numéros à afficher en fonction de la phase
  const numbersToDisplay =
    phase === "observation"
      ? displayedNumbers
      : selectedNumbers;

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      {/* En-tête avec phase, tours restants et capital */}
      <PanelHeader
        compact={compact}
        phase={
          phase === "observation"
            ? "Observation"
            : phase === "play"
            ? "Jeu"
            : "Terminée"
        }
      >
        {phase === "observation"
          ? `Tours d'observation restants : ${remainingObservationTours}`
          : `Tours de jeu restants : ${remainingPlayTours}`}
      </PanelHeader>

      {/* Affichage des numéros */}
      <div className="space-y-4">
        <div>
          {!compact && (
            <div className="text-white/70 mb-2 court:mb-1">Numéros observés :</div>
          )}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-2 court:gap-1">
            {numbersToDisplay.map((number) => (
              <button
                key={number}
                className={`py-2 court:py-1 text-center border border-roulette-gold/30 rounded transition-colors duration-200 font-bold ${getButtonColor(
                  number
                )}`}
              >
                {formatRouletteNumber(number)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChasseMethod;
