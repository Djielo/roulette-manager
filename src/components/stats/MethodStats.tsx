import { FC, useState } from "react";
import { NO_STATS, useCommonMethodsStore } from "../../store/useCommonMethodsStore";
import { formatEuros, formatPercent } from "../../utils/rouletteUtils";

// Parties terminées de chaque méthode
const MethodStats: FC = () => {
  const { methods, stats: allStats, sessionStats } = useCommonMethodsStore();
  const [isAll, setIsAll] = useState(false);
  const stats = isAll ? allStats : sessionStats;

  return (
    <div className="h-full overflow-auto text-white text-sm">
      <table className="w-full text-center">
        <thead className="text-roulette-gold/80">
          <tr>
            <th className="text-left font-normal pb-1">
              <select
                value={isAll ? "all" : "session"}
                onChange={(e) => setIsAll(e.target.value === "all")}
                aria-label="Période des statistiques"
                className="bg-roulette-navy border border-roulette-gold/50 rounded text-sm text-roulette-gold py-0 pl-1 pr-7"
              >
                <option value="session">Cette session</option>
                <option value="all">Toutes les sessions</option>
              </select>
            </th>
            <th className="font-normal pb-1 px-1">Parties</th>
            <th className="font-normal pb-1 px-1">Gagnées</th>
            <th className="font-normal pb-1 px-1">Perdues</th>
            <th className="font-normal pb-1 px-1">Nulles</th>
            <th className="font-normal pb-1 px-1">Résultat</th>
          </tr>
        </thead>
        <tbody>
          {methods.map(({ id, name }) => {
            const { wins, losses, draws, profit } = stats[id] ?? NO_STATS;
            const played = wins + losses + draws;
            const percent = (count: number) =>
              played ? ` (${formatPercent(Math.round((count / played) * 100))})` : "";

            return (
              <tr key={id} className="border-t border-roulette-gold/20">
                <td className="text-left py-1">{name}</td>
                <td className="px-1">{played}</td>
                <td className="px-1">
                  {wins}
                  {percent(wins)}
                </td>
                <td className="px-1">
                  {losses}
                  {percent(losses)}
                </td>
                <td className="px-1">{draws}</td>
                <td
                  className={`px-1 whitespace-nowrap ${
                    profit > -0.005 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {formatEuros(profit, true)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default MethodStats;
