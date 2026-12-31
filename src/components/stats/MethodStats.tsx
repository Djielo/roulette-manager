import { FC } from "react";
import { useCommonMethodsStore } from "../../store/useCommonMethodsStore";

// Bilan de chaque méthode depuis la dernière réinitialisation
const MethodStats: FC = () => {
  const { methods, stats } = useCommonMethodsStore();

  return (
    <div className="h-full overflow-auto text-white text-sm">
      <table className="w-full text-right">
        <thead className="text-roulette-gold/80">
          <tr>
            <th className="text-left font-normal pb-1">Méthode</th>
            <th className="font-normal pb-1 pl-2">Tours joués</th>
            <th className="font-normal pb-1 pl-2">Gagnés</th>
            <th className="font-normal pb-1 pl-2">Perdus</th>
            <th className="font-normal pb-1 pl-2">Résultat</th>
          </tr>
        </thead>
        <tbody>
          {methods.map(({ id, name }) => {
            const { wins = 0, losses = 0, profit = 0 } = stats[id] ?? {};
            const played = wins + losses;
            const percent = (count: number) =>
              played ? ` (${Math.round((count / played) * 100)}%)` : "";

            return (
              <tr key={id} className="border-t border-roulette-gold/20">
                <td className="text-left py-1">{name}</td>
                <td className="pl-2">{played}</td>
                <td className="pl-2">
                  {wins}
                  {percent(wins)}
                </td>
                <td className="pl-2">
                  {losses}
                  {percent(losses)}
                </td>
                <td
                  className={`pl-2 whitespace-nowrap ${
                    profit > -0.005 ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {profit > -0.005 ? "+" : "-"}
                  {Math.abs(profit).toFixed(2)}€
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
