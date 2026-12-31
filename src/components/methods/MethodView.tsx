import { FC, useEffect, useRef, useState } from "react";
import { useRouletteStore } from "../../store/useRouletteStore";
import type { Method } from "../../types/methodsTypes";
import WaitCountdown from "../shared/WaitCountdown";
import RouletteTable from "../roulette/RouletteTable";
import { PANELS } from "./panels";
import SemiAutoView from "./SemiAutoView";

const MethodView: FC = () => {
  const store = useRouletteStore();
  const isSemiAuto = store.semiAuto && store.isPlaying;
  const activeMethodId = isSemiAuto ? undefined : store.running[0]?.methodId;
  const activeMethod = store.methods.find(
    (m: Method) => m.id === activeMethodId
  );
  const methodCapital = activeMethod
    ? store.methodCapital[activeMethod.id]
    : null;
  // Évolution de la méthode en cours (celle de la session est à gauche)
  const evolution = methodCapital
    ? methodCapital.current - methodCapital.initial
    : 0;
  const evolutionPercentage = methodCapital?.initial
    ? (evolution / methodCapital.initial) * 100
    : 0;

  // État et ref pour l'animation du capital
  const [capitalChanged, setCapitalChanged] = useState(false);
  const lastCapitalRef = useRef(methodCapital?.current);

  // Effet pour détecter les changements de capital et déclencher l'animation
  useEffect(() => {
    if (!methodCapital) {
      setCapitalChanged(false);
      lastCapitalRef.current = undefined;
    } else if (methodCapital.current !== lastCapitalRef.current) {
      setCapitalChanged(true);
      lastCapitalRef.current = methodCapital.current;

      // Réinitialiser l'animation après 1 seconde
      const timer = setTimeout(() => {
        setCapitalChanged(false);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [methodCapital]);

  const Panel = isSemiAuto
    ? SemiAutoView
    : activeMethodId
    ? PANELS[activeMethodId]
    : WaitCountdown;

  return (
    <div className="h-full p-4 court:p-3 flex flex-col">
      {/* En-tête méthode */}
      <div className="mb-4 court:mb-2 border-b border-roulette-gold/30 pb-4 court:pb-2">
        <div className="flex justify-between items-center gap-4">
          <div className="text-roulette-gold text-xl">
            {isSemiAuto
              ? `Semi-automatique : ${store.running.length} en jeu, ${store.maxRunning} au maximum`
              : activeMethod?.name || "Sélectionnez une méthode"}
          </div>
          {store.isPlaying && (
            <button
              onClick={store.toggleCatchUp}
              className={`text-sm px-3 py-1 rounded border border-roulette-gold/50 hover:border-roulette-gold ${
                store.isCatchingUp
                  ? "bg-roulette-gold text-black font-bold"
                  : "text-white"
              }`}
            >
              {store.isCatchingUp ? "Reprendre le jeu" : "Numéros manqués"}
            </button>
          )}
        </div>
        {store.pausedAt && !store.isCatchingUp && (
          <div className="text-white text-sm mt-1">
            Session en pause : le temps est arrêté, 10 minutes maximum par session.
          </div>
        )}
        {store.isCatchingUp && (
          <div className="text-white text-sm mt-1">
            Cliquez dans l'ordre les numéros sortis sans que vous ayez misé, puis
            reprenez le jeu.
          </div>
        )}
      </div>

      {/* Section principale */}
      <div className="flex flex-col-reverse sm:flex-row gap-4 flex-1 min-h-0 pb-2 border-b-2 border-roulette-gold/30">
        {/* Bloc gauche */}
        <div className="flex-1 overflow-y-auto">
          <Panel />
        </div>

        {/* Capitaux à droite ; en semi-automatique, chaque carte a son résultat */}
        <div className={`w-full sm:w-36 ${isSemiAuto ? "hidden" : ""}`}>
          <div className="flex sm:flex-col gap-2 court:gap-1">
            <div className="bg-roulette-roi p-2 court:p-1 rounded-lg flex-1">
              <div className="text-sm text-roulette-gold/80">
                Capital Initial
              </div>
              <div className="text-white">
                {methodCapital
                  ? `${
                      typeof methodCapital.initial === "number"
                        ? methodCapital.initial.toFixed(2)
                        : "0.00"
                    }€`
                  : "N/A"}
              </div>
            </div>
            <div className="bg-roulette-roi p-2 court:p-1 rounded-lg flex-1">
              <div className="text-sm text-roulette-gold/80">
                Capital Actuel
              </div>
              <div
                className={`text-white transition-all duration-300 ${
                  capitalChanged ? "bg-yellow-500/30 font-bold scale-110" : ""
                }`}
              >
                {methodCapital
                  ? `${
                      typeof methodCapital.current === "number"
                        ? methodCapital.current.toFixed(2)
                        : "0.00"
                    }€`
                  : "N/A"}
              </div>
            </div>
            <div className="bg-roulette-roi p-2 court:p-1 rounded-lg flex-1">
              <div className="text-sm text-roulette-gold/80">Évolution</div>
              <div
                className={`${
                  evolution >= 0
                    ? "text-green-500"
                    : "text-red-500"
                }`}
              >
                {evolution >= 0 ? "+" : ""}
                {evolution.toFixed(2)}€ (
                {evolutionPercentage.toFixed(1)}%)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table de roulette */}
      <div className="mt-1">
        <RouletteTable />
      </div>
    </div>
  );
};

export default MethodView;
