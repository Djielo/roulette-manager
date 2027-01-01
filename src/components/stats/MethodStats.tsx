import { FC, useState } from "react";
import { useAppManagerStore } from "../../store/useAppManagerStore";
import { NO_STATS, useCommonMethodsStore } from "../../store/useCommonMethodsStore";
import { formatEuros, formatPercent } from "../../utils/rouletteUtils";
import ConfirmModal from "../shared/ConfirmModal";

// Parties terminées de chaque méthode
const MethodStats: FC = () => {
  const {
    methods,
    stats: allStats,
    sessionStats,
    resetAllStats,
  } = useCommonMethodsStore();
  const isPlaying = useAppManagerStore((state) => state.isPlaying);
  const [resetOpen, setResetOpen] = useState(false);
  const [isAll, setIsAll] = useState(false);
  const stats = isAll ? allStats : sessionStats;

  return (
    <div className="h-full overflow-auto text-white text-sm">
      <table className="w-full text-center">
        <thead className="text-roulette-gold/80">
          <tr>
            <th className="text-left font-normal pb-1 whitespace-nowrap">
              <select
                value={isAll ? "all" : "session"}
                onChange={(e) => setIsAll(e.target.value === "all")}
                aria-label="Période des statistiques"
                className="bg-roulette-navy border border-roulette-gold/50 rounded text-sm text-roulette-gold py-0 pl-1 pr-7"
              >
                <option value="session">Cette session</option>
                <option value="all">Toutes les sessions</option>
              </select>
              {isAll && (
                <button
                  onClick={() => setResetOpen(true)}
                  disabled={isPlaying}
                  aria-label="Réinitialiser toutes les statistiques"
                  title={
                    isPlaying
                      ? "Possible une fois la session terminée"
                      : "Réinitialiser toutes les statistiques"
                  }
                  className="ml-2 align-middle disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  🗑️
                </button>
              )}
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

      {resetOpen && (
        <ConfirmModal
          title="Réinitialiser toutes les statistiques ?"
          confirmLabel="Réinitialiser"
          onConfirm={() => {
            resetAllStats();
            setResetOpen(false);
          }}
          onClose={() => setResetOpen(false)}
        >
          <p>
            Les statistiques de toutes les méthodes seront remises à zéro, pour
            toutes les sessions. On ne pourra pas les récupérer.
          </p>
          <p className="text-white/70">
            Ne changent pas : le capital, vos réglages et l'historique des numéros.
          </p>
        </ConfirmModal>
      )}
    </div>
  );
};

export default MethodStats;
