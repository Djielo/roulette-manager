import { FC } from "react";
import {
  BOOSTER_PIECES,
  getCarreNumbers,
  LAST_STEP,
  useBoosterStore,
} from "../../store/useBoosterStore";
import { useMethodConfigStore } from "../../store/useMethodConfigStore";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";
import { formatEuros } from "../../utils/rouletteUtils";

const BoosterMethod: FC<PanelProps> = ({ compact }) => {
  const { step, dozens, sixains, carres } = useBoosterStore();
  const { getMethodConfig } = useMethodConfigStore();
  const { betUnit } = getMethodConfig("booster");

  const range = (value: number, size: number) =>
    `${(value - 1) * size + 1} à ${value * size}`;
  const groups = [
    {
      label: "Douzaines",
      pieces: BOOSTER_PIECES.dozen,
      values: dozens.map((dozen) => range(dozen, 12)),
    },
    {
      label: "Sixains",
      pieces: BOOSTER_PIECES.sixain,
      values: sixains.map((sixain) => range(sixain, 6)),
    },
    {
      label: "Carrés",
      pieces: BOOSTER_PIECES.carre,
      values: carres.map((carre) => getCarreNumbers(carre).join("-")),
    },
  ].filter(({ values }) => values.length > 0);

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader compact={compact} phase="Jeu">
        Étape {step} sur {LAST_STEP}
      </PanelHeader>

      <div className="space-y-2 court:space-y-1 text-sm">
        {groups.map(({ label, pieces, values }) => (
          <div key={label}>
            <div className="text-white/70">
              {label}, {formatEuros(betUnit * pieces)} chacun
              {label === "Douzaines" && "e"}
            </div>
            <div className="flex flex-wrap gap-1">
              {values.map((value) => (
                <div
                  key={value}
                  className="px-2 py-0.5 rounded border border-green-400 bg-green-900/40 text-white font-bold whitespace-nowrap"
                >
                  {value}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BoosterMethod;
