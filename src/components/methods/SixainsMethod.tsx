import { FC } from "react";
import {
  ABSENCE_TO_PLAY,
  getSixainBet,
  useSixainsStore,
} from "../../store/useSixainsStore";
import SixainCard from "./SixainCard";

const SixainsMethod: FC = () => {
  const games = useSixainsStore((state) => state.games);
  const playing = games.filter((game) => game.coup > 0).length;

  return (
    <div className="p-4 court:p-1">
      <div className="mb-4 court:mb-1 text-center">
        <div className="text-roulette-gold text-xl">
          Phase : {playing > 0 ? "Jeu" : "Observation"}
        </div>
        <div className="text-white/70">
          Un sixain est joué après {ABSENCE_TO_PLAY} tours sans sortir
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 court:gap-1">
        {games.map((game) => (
          <SixainCard
            key={game.sixain}
            sixain={game.sixain}
            isPlaying={game.coup > 0}
            details={`absent ${game.absence}`}
            bet={`${getSixainBet(game.coup).toFixed(2)}€`}
            coup={`coup ${game.coup}`}
            balance={game.balance}
          />
        ))}
      </div>
    </div>
  );
};

export default SixainsMethod;
