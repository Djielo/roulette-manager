import { FC } from "react";
import { formatEuros } from "../../utils/rouletteUtils";

interface SixainCardProps {
  sixain: number;
  isPlaying: boolean;
  details: string;
  bet: string;
  coup: string;
  balance: number;
}

// État d'un sixain, commun à SDC et Tiers sur Sixains
const SixainCard: FC<SixainCardProps> = ({
  sixain,
  isPlaying,
  details,
  bet,
  coup,
  balance,
}) => (
  <div
    className={`border rounded px-2 py-1 text-sm ${
      isPlaying
        ? "border-green-400 bg-green-900/40 text-white"
        : "border-roulette-gold/30 text-white/50"
    }`}
  >
    <div className="flex justify-between gap-2">
      <span className="font-bold whitespace-nowrap">
        {sixain * 6 - 5} à {sixain * 6}
      </span>
      <span className="whitespace-nowrap">{details}</span>
    </div>
    <div className="flex flex-wrap justify-between gap-x-2">
      {isPlaying ? (
        <>
          <span>
            {bet} ({coup})
          </span>
          <span className={balance < 0 ? "text-red-400" : ""}>
            {formatEuros(balance)}
          </span>
        </>
      ) : (
        <span>en attente</span>
      )}
    </div>
  </div>
);

export default SixainCard;
