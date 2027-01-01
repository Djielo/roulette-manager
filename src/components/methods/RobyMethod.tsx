import { FC } from "react";
import { Bet } from "../../methods/types";
import { useMethodConfigStore } from "../../store/useMethodConfigStore";
import {
  getNumbers,
  getRecoveries,
  ROBY_TOURS,
  useRobyStore,
} from "../../store/useRobyStore";
import { useRouletteStore } from "../../store/useRouletteStore";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";
import { formatEuros } from "../../utils/rouletteUtils";

const getPlace = ({ type, value }: Bet) =>
  type === "dozen" ? `${value * 12 - 11} à ${value * 12}` : `C${value}`;

const RobyMethod: FC<PanelProps> = ({ compact }) => {
  useRouletteStore(); // Suit l'historique
  useRobyStore();
  const { getMethodConfig } = useMethodConfigStore();
  const { betUnit } = getMethodConfig("roby");

  const groups = [
    {
      label: `Pleins, ${formatEuros(betUnit)} chacun`,
      chips: getNumbers().map(({ number, tour }) => ({
        number,
        detail: `${tour}/${ROBY_TOURS}`,
      })),
    },
    {
      label: "Douzaines et colonnes des numéros pas sortis",
      chips: getRecoveries().map(({ number, bets }) => ({
        number,
        detail: bets
          .map((bet) => `${getPlace(bet)} à ${formatEuros(bet.amount)}`)
          .join(", "),
      })),
    },
  ].filter(({ chips }) => chips.length > 0);

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader
        compact={compact}
        phase={groups.length > 0 ? "Jeu" : "Observation"}
      >
        {groups.length > 0
          ? `Chaque numéro se joue ${ROBY_TOURS} tours en plein`
          : "On attend qu'un numéro atteigne son écart"}
      </PanelHeader>

      <div className="space-y-2 court:space-y-1 text-sm">
        {groups.map(({ label, chips }) => (
          <div key={label}>
            <div className="text-white/70">{label}</div>
            <div className="flex flex-wrap gap-1">
              {chips.map(({ number, detail }) => (
                <div
                  key={number}
                  className="px-2 py-0.5 rounded border border-green-400 bg-green-900/40 text-white"
                >
                  <span className="font-bold">n°{number} :</span> {detail}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RobyMethod;
