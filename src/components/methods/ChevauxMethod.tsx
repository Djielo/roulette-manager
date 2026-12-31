import { FC } from "react";
import {
  getChevalBet,
  MAX_CHEVAUX,
  MAX_LEVEL,
  useChevauxStore,
} from "../../store/useChevauxStore";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";

const ChevauxMethod: FC<PanelProps> = ({ compact }) => {
  const { chevaux, level } = useChevauxStore();
  const isPlaying = chevaux.length > 0;

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader compact={compact} phase={isPlaying ? "Jeu" : "Observation"}>
        {isPlaying
          ? `${chevaux.length} sur ${MAX_CHEVAUX} chevaux, ${getChevalBet(
              level
            ).toFixed(2)}€ chacun (palier ${level}/${MAX_LEVEL})`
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
