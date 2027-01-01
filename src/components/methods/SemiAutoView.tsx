import { FC } from "react";
import { useRouletteStore } from "../../store/useRouletteStore";
import { PANELS } from "./panels";
import { formatEuros, round } from "../../utils/rouletteUtils";

// Semi-automatique : une carte par méthode en jeu
const SemiAutoView: FC = () => {
  const { running, methods, methodCapital } = useRouletteStore();

  if (running.length === 0) {
    return (
      <div className="p-4 text-center text-white/70">
        Aucune méthode ne peut miser pour l'instant. Cliquez les numéros qui
        sortent : la première prête se lancera toute seule.
      </div>
    );
  }

  return (
    <div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))]">
      {running.map(({ methodId }) => {
        const Panel = PANELS[methodId];
        const { initial, current, stake } = methodCapital[methodId];
        const result = round(current + stake - initial); // Mises posées non perdues
        return (
          <div
            key={methodId}
            className="border border-roulette-gold/30 rounded-lg p-2 min-w-0"
          >
            <div className="flex justify-between gap-2 mb-1">
              <span className="text-roulette-gold">
                {methods.find((m) => m.id === methodId)?.name}
              </span>
              <span
                className={`whitespace-nowrap ${
                  result >= 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                {formatEuros(result, true)}
              </span>
            </div>
            <Panel compact />
          </div>
        );
      })}
    </div>
  );
};

export default SemiAutoView;
