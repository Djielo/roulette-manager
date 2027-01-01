import { FC } from "react";
import {
  ABSENCE_TO_PLAY,
  getSixainBet,
  useSixainsStore,
} from "../../store/useSixainsStore";
import PanelHeader from "./PanelHeader";
import SixainCard from "./SixainCard";
import SixainGrid from "./SixainGrid";
import { PanelProps } from "./types";
import { formatEuros } from "../../utils/rouletteUtils";

const SixainsMethod: FC<PanelProps> = ({ compact }) => {
  const games = useSixainsStore((state) => state.games);
  const playing = games.filter((game) => game.coup > 0);
  const displayed = compact ? playing : games;

  return (
    <div className={compact ? "" : "p-4 court:p-1"}>
      <PanelHeader
        compact={compact}
        phase={playing.length > 0 ? "Jeu" : "Observation"}
      >
        Un sixain est joué après {ABSENCE_TO_PLAY} tours sans sortir
      </PanelHeader>

      <SixainGrid compact={compact}>
        {displayed.map((game) => (
          <SixainCard
            key={game.sixain}
            sixain={game.sixain}
            isPlaying={game.coup > 0}
            details={`absent ${game.absence}`}
            bet={formatEuros(getSixainBet(game.coup))}
            coup={`coup ${game.coup}`}
            balance={game.balance}
          />
        ))}
      </SixainGrid>
    </div>
  );
};

export default SixainsMethod;
