import { FC } from "react";
import { useMethodConfigStore } from "../../store/useMethodConfigStore";
import {
  getFetiches,
  getFollower,
  getPieces,
  useSuiveuseStore,
} from "../../store/useSuiveuseStore";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";
import { formatEuros } from "../../utils/rouletteUtils";

const SuiveuseMethod: FC<PanelProps> = ({ compact }) => {
  const { last } = useSuiveuseStore();
  const { getMethodConfig } = useMethodConfigStore();
  const { betUnit } = getMethodConfig("suiveuse");
  const numbers = getFetiches(last);

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader
        compact={compact}
        phase={numbers.length > 0 ? "Jeu" : "Observation"}
      >
        {last === null
          ? "On attend le premier numéro"
          : numbers.length > 0
          ? `Après le ${last}, on joue les fétiches du ${getFollower(last)}`
          : `Rien à jouer après le ${last}, on attend le numéro suivant`}
      </PanelHeader>

      {numbers.length > 0 && (
        <div className="text-sm">
          <div className="text-white/70">
            Pleins, {formatEuros(betUnit * getPieces())} chacun
          </div>
          <div className="flex flex-wrap gap-1">
            {numbers.map((number) => (
              <div
                key={number}
                className="px-2 py-0.5 rounded border border-green-400 bg-green-900/40 text-white font-bold whitespace-nowrap"
              >
                {number}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SuiveuseMethod;
