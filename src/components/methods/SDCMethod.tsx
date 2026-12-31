import { FC } from "react";
import {
  getSdcBets,
  SDC_PROGRESSION,
  useSdcStore,
} from "../../store/useSdcStore";
import SixainCard from "./SixainCard";

const SDCMethod: FC = () => {
  const { remainingObservation, games } = useSdcStore();

  return (
    <div className="p-4 court:p-1">
      <div className="mb-4 court:mb-1 text-center">
        <div className="text-roulette-gold text-xl">
          Phase : {remainingObservation > 0 ? "Observation" : "Jeu"}
        </div>
        <div className="text-white/70">
          {remainingObservation > 0
            ? `Tours d'observation restants : ${remainingObservation}`
            : games.length > 0
            ? "Mise égale sur chaque sixain, sa douzaine et sa colonne"
            : "Aucun sixain absent des 10 derniers numéros, on attend"}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 court:gap-1">
        {games.map((game) => {
          const [bet, dozen, column] = getSdcBets(game);
          return (
            <SixainCard
              key={game.sixain}
              sixain={game.sixain}
              isPlaying
              details={`+ D${dozen.value} + C${column.value}`}
              bet={`3 × ${bet.amount.toFixed(2)}€`}
              coup={`coup ${game.coup}/${SDC_PROGRESSION.length}`}
              balance={game.balance}
            />
          );
        })}
      </div>
    </div>
  );
};

export default SDCMethod;
