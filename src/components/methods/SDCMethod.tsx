import { FC } from "react";
import {
  getSdcBets,
  SDC_PROGRESSION,
  useSdcStore,
} from "../../store/useSdcStore";
import PanelHeader from "./PanelHeader";
import SixainCard from "./SixainCard";
import SixainGrid from "./SixainGrid";
import { PanelProps } from "./types";
import { formatEuros } from "../../utils/rouletteUtils";

const SDCMethod: FC<PanelProps> = ({ compact }) => {
  const { remainingObservation, games } = useSdcStore();

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader
        compact={compact}
        phase={remainingObservation > 0 ? "Observation" : "Jeu"}
      >
        {remainingObservation > 0
          ? `Tours d'observation restants : ${remainingObservation}`
          : games.length > 0
          ? "Mise égale sur chaque sixain, sa douzaine et sa colonne"
          : "Aucun sixain absent des 10 derniers numéros, on attend"}
      </PanelHeader>

      <SixainGrid compact={compact}>
        {games.map((game) => {
          const [bet, dozen, column] = getSdcBets(game);
          return (
            <SixainCard
              key={game.sixain}
              sixain={game.sixain}
              isPlaying
              details={`+ D${dozen.value} + C${column.value}`}
              bet={`3 × ${formatEuros(bet.amount)}`}
              coup={`coup ${game.coup}/${SDC_PROGRESSION.length}`}
              balance={game.balance}
            />
          );
        })}
      </SixainGrid>
    </div>
  );
};

export default SDCMethod;
