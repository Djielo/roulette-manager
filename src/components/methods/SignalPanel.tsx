import { FC } from "react";
import { getBetName } from "../../methods/bets";
import { SignalMethod } from "../../store/createSignalMethod";
import { useMethodConfigStore } from "../../store/useMethodConfigStore";
import { useRouletteStore } from "../../store/useRouletteStore";
import { formatEuros } from "../../utils/rouletteUtils";
import BetGroups from "./BetGroups";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";

// Panneau commun aux méthodes qui attendent un signal
export const createSignalPanel = (method: SignalMethod) => {
  const SignalPanel: FC<PanelProps> = ({ compact }) => {
    useRouletteStore(); // Suit l'historique
    method.useStore();
    const { getMethodConfig } = useMethodConfigStore();
    const { betUnit, isGainBased } = getMethodConfig(method.id);

    const groups = method.getGames().map(({ label, bets }) => ({
      label,
      chips: bets.map((bet) => ({
        title: getBetName(bet),
        detail: formatEuros(betUnit * bet.amount),
      })),
    }));
    const isPlaying = groups.some(({ chips }) => chips.length > 0);

    return (
      <div className={compact ? "" : "p-4 court:p-1"}>
        <PanelHeader compact={compact} phase={isPlaying ? "Jeu" : "Observation"}>
          {!isPlaying
            ? method.waiting
            : isGainBased
            ? "Les mises suivent ce qui manque pour atteindre le gain voulu"
            : "Mises du prochain tour"}
        </PanelHeader>
        <BetGroups groups={groups} />
      </div>
    );
  };
  return SignalPanel;
};
