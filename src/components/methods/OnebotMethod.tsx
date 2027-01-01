import { FC } from "react";
import { useMethodConfigStore } from "../../store/useMethodConfigStore";
import {
  getNumberPieces,
  getPlayedNumbers,
  getPlayedPlaces,
  ONEBOT_TOURS,
  useOnebotStore,
} from "../../store/useOnebotStore";
import { useRouletteStore } from "../../store/useRouletteStore";
import { formatEuros, getNeighbors } from "../../utils/rouletteUtils";
import BetGroups from "./BetGroups";
import PanelHeader from "./PanelHeader";
import { PanelProps } from "./types";

const STAKE_NAMES = ["Rouge", "Impair", "13 à 24", "C2"];

const OnebotMethod: FC<PanelProps> = ({ compact }) => {
  useRouletteStore(); // Suit l'historique
  useOnebotStore();
  const { getMethodConfig } = useMethodConfigStore();
  const { betUnit, onebotGames, isOnebotToProfit, isGainBased } =
    getMethodConfig("onebot");

  const numbers = getPlayedNumbers();
  const isPlaying = numbers.length > 0 || onebotGames !== "numbers";
  const groups = [
    {
      label: `Numéro et ses 4 voisins, ${formatEuros(
        betUnit * getNumberPieces()
      )} chacun`,
      chips: numbers.map(({ number, tours }) => ({
        title: getNeighbors(number, 2).join(" - "),
        detail: isOnebotToProfit
          ? `tour ${tours + 1}`
          : `${tours + 1}/${ONEBOT_TOURS}`,
      })),
    },
    {
      label: "Mises à chaque tour",
      chips: getPlayedPlaces().map(({ amount }, i) => ({
        title: STAKE_NAMES[i],
        detail: formatEuros(betUnit * amount),
      })),
    },
  ];

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader compact={compact} phase={isPlaying ? "Jeu" : "Observation"}>
        {numbers.length > 0
          ? isOnebotToProfit
            ? "Les 5 numéros se jouent jusqu'au bénéfice"
            : `Les 5 numéros se jouent ${ONEBOT_TOURS} tours au maximum`
          : onebotGames === "stakes"
          ? isGainBased
            ? "Les mises suivent ce qui manque pour atteindre le gain voulu"
            : "+1 pièce sur chaque mise qui gagne"
          : "On attend un numéro à jouer avec ses voisins"}
      </PanelHeader>
      <BetGroups groups={groups} />
    </div>
  );
};

export default OnebotMethod;
