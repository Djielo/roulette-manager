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
import BetGroups from "./BetGroups";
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
        title: `n°${number}`,
        detail: `${tour}/${ROBY_TOURS}`,
      })),
    },
    {
      label: "Douzaines et colonnes des numéros pas sortis",
      chips: getRecoveries().map(({ number, bets }) => ({
        title: `n°${number}`,
        detail: bets
          .map((bet) => `${getPlace(bet)} à ${formatEuros(bet.amount)}`)
          .join(", "),
      })),
    },
  ];
  const isPlaying = groups.some(({ chips }) => chips.length > 0);

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader
        compact={compact}
        phase={isPlaying ? "Jeu" : "Observation"}
      >
        {isPlaying
          ? `Chaque numéro se joue ${ROBY_TOURS} tours en plein`
          : "On attend qu'un numéro atteigne son écart"}
      </PanelHeader>

      <BetGroups groups={groups} />
    </div>
  );
};

export default RobyMethod;
