import { FC } from "react";
import {
  getChevalBet,
  MAX_CHEVAUX,
  useChevauxStore,
} from "../../store/useChevauxStore";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";
import { formatEuros } from "../../utils/rouletteUtils";

const ChevauxMethod: FC<PanelProps> = ({ compact }) => {
  const { chevaux, level } = useChevauxStore();
  const isPlaying = chevaux.length > 0;

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader compact={compact} phase={isPlaying ? "Jeu" : "Observation"}>
        {isPlaying
          ? `${chevaux.length} sur ${MAX_CHEVAUX} chevaux, ${formatEuros(
              getChevalBet(level)
            )} chacun (palier ${level})`
          : "On attend un numéro autre que zéro"}
      </PanelHeader>

      <div className="flex flex-wrap gap-2 court:gap-1">
        {chevaux.map((first) => (
          <div
            key={first}
            className="px-3 py-1 rounded border border-green-400 bg-green-900/40 text-white font-bold text-sm whitespace-nowrap"
          >
            {first} - {first + 3}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChevauxMethod;
