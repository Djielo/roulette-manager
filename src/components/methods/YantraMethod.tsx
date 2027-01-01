import { FC } from "react";
import { getCarreNumbers } from "../../store/useBoosterStore";
import { useMethodConfigStore } from "../../store/useMethodConfigStore";
import {
  getYantraCarre,
  getYantraGrid,
  useYantraStore,
} from "../../store/useYantraStore";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";
import { formatEuros } from "../../utils/rouletteUtils";

const YantraMethod: FC<PanelProps> = ({ compact }) => {
  const { playing, barred, tours } = useYantraStore();
  const { getMethodConfig } = useMethodConfigStore();
  const { betUnit, yantraBets, yantraTours } = getMethodConfig("yantra");
  const isPlaying = playing.length > 0;

  const groups = [
    { label: "Pleins", isPlayed: yantraBets !== "carres", values: playing },
    {
      label: "Carrés",
      isPlayed: yantraBets !== "pleins",
      values: playing.map((n) => getCarreNumbers(getYantraCarre(n)).join("-")),
    },
  ].filter(({ isPlayed }) => isPlayed);

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader compact={compact} phase={isPlaying ? "Jeu" : "Observation"}>
        {isPlaying
          ? `Tour ${tours + 1} sur ${yantraTours}`
          : "On attend qu'il ne reste qu'un numéro dans une ligne ou une colonne"}
      </PanelHeader>

      {isPlaying ? (
        <div className="space-y-2 court:space-y-1 text-sm">
          {groups.map(({ label, values }) => (
            <div key={label}>
              <div className="text-white/70">
                {label}, {formatEuros(betUnit)} chacun
              </div>
              <div className="flex flex-wrap gap-1">
                {values.map((value, i) => (
                  <div
                    key={i}
                    className="px-2 py-0.5 rounded border border-green-400 bg-green-900/40 text-white font-bold whitespace-nowrap"
                  >
                    {value}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Numéros barrés en gris
        <div className="grid grid-cols-6 gap-1 w-fit mx-auto text-sm text-center">
          {getYantraGrid()
            .flat()
            .map((number) => (
              <div
                key={number}
                className={`w-8 rounded border ${
                  barred.includes(number)
                    ? "border-white/10 text-white/25 line-through"
                    : "border-roulette-gold/50 text-white"
                }`}
              >
                {number}
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default YantraMethod;
