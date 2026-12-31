import { FC } from "react";
import { formatDuration } from "../../utils/rouletteUtils";
import { useWaitSeconds } from "../../hooks/useWaitSeconds";

// Décompte avant la prochaine session, affiché seulement s'il faut attendre
const WaitCountdown: FC = () => {
  const seconds = useWaitSeconds();
  if (seconds === 0) return null;

  return (
    <div className="text-center p-2">
      <div className="text-roulette-gold">Prochaine session possible dans</div>
      <div className="text-white text-4xl font-bold tabular-nums my-1">
        {formatDuration(seconds)}
      </div>
      <div className="text-white/70 text-sm">
        Attente réglable dans les paramètres ⚙️
      </div>
    </div>
  );
};

export default WaitCountdown;
