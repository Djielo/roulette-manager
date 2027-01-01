import { FC, useEffect, useRef, useState } from "react";

import { useRouletteStore } from "../../store/useRouletteStore";
import type { Method } from "../../types/methodsTypes";
import MethodConfig from "../config/MethodConfig";
import HistoryDisplay from "../history/HistoryDisplay";
import MethodsModal from "../modal/MethodsModal";
import SetupModal from "../setup/SetupModal";
import ConfirmModal from "../shared/ConfirmModal";
import NumberField from "../shared/NumberField";
import {
  formatDuration,
  formatEuros,
  formatEvolution,
  round,
} from "../../utils/rouletteUtils";
import { useWaitSeconds } from "../../hooks/useWaitSeconds";
import MethodStats from "../stats/MethodStats";
import SessionTrends from "../stats/SessionTrends";
import RiskModal from "./RiskModal";
import TimeUpModal from "./TimeUpModal";

const MethodManager: FC = () => {
  const [activeTab, setActiveTab] = useState<"history" | "stats" | "trends">(
    "history"
  );
  const [configMethodId, setConfigMethodId] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const [stopOpen, setStopOpen] = useState(false);
  const [methodsModalOpen, setMethodsModalOpen] = useState(false);
  const {
    capital,
    timer,
    limits,
    setCapital,
    setTimer,
    setMaxLoss,
    setTargetProfit,
    togglePlay,
    reset,
    stopSession,
    clearNotice,
    timeUpOpen,
    riskyStake,
    overtimeRemaining,
    sessionLocked,
    isPlaying,
    pausedAt,
    pauseRemaining,
    pause,
    endPause,
    running,
    waiting,
    pendingMethods,
    getSortedMethods,
  } = useRouletteStore();
  const waitSeconds = useWaitSeconds();

  // Fin de l'attente : la prochaine session part du capital actuel, et le
  // message de la session précédente disparaît
  const lastWaitRef = useRef(waitSeconds);
  useEffect(() => {
    if (lastWaitRef.current > 0 && waitSeconds === 0) {
      setCapital("initial", capital.current);
      clearNotice();
    }
    lastWaitRef.current = waitSeconds;
  }, [waitSeconds, capital, setCapital, clearNotice]);
  const stake = running
    .flatMap((game) => game.bets)
    .reduce((sum, bet) => sum + bet.amount, 0);
  // Les mises posées ne sont pas encore perdues : elles ont leur propre case
  const evolution = round(capital.evolution.amount + stake);

  return (
    <div className="contents large:flex flex-col h-full gap-4 court:gap-3">
      <div className="border-2 border-roulette-gold/30 p-4 court:p-3 rounded-lg min-w-0 order-1">
        {/* Capital */}
        <div className="mb-4 court:mb-2">
          <h3 className="font-semibold mb-2 court:mb-1 text-roulette-gold">
            Gestion du Capital
          </h3>
          <div className="grid grid-cols-2 xl:grid-cols-[1fr_1fr_1.5fr_1.05fr] items-end gap-x-2 gap-y-1">
            <div>
              <label className="block text-roulette-gold/80 text-sm">
                Capital Initial:
              </label>
              <NumberField
                euros
                disabled={sessionLocked}
                min={30}
                value={capital.initial}
                onChange={(value) => setCapital("initial", value)}
              />
            </div>
            <div>
              <label className="block text-roulette-gold/80 text-sm">
                Capital Actuel:
              </label>
              <div className="p-2 court:p-1 bg-roulette-navy border border-roulette-gold/30 rounded text-white">
                {formatEuros(capital.current)}
              </div>
            </div>
            <div>
              <label className="block text-roulette-gold/80 text-sm">
                Évolution:
              </label>
              <div className="p-2 court:p-1 bg-roulette-navy border border-roulette-gold/30 rounded text-white">
                <span
                  className={
                    evolution >= 0
                      ? "text-green-500"
                      : "text-red-500"
                  }
                >
                  {formatEvolution(
                    evolution,
                    capital.initial ? (evolution / capital.initial) * 100 : 0
                  )}
                </span>
              </div>
            </div>
            <div title="Total des mises posées sur le tapis">
              <label className="block text-roulette-gold/80 text-sm">
                Mises cumulées:
              </label>
              <div className="p-2 court:p-1 bg-roulette-navy border border-roulette-gold/30 rounded text-white">
                {formatEuros(stake)}
              </div>
            </div>
          </div>
        </div>

        {/* Contrôles */}
        <div className="mb-4 court:mb-2">
          <h3 className="font-semibold mb-2 court:mb-1 text-roulette-gold">
            Gestion de la sécurité
          </h3>
          <div className="grid grid-cols-3 items-end gap-4">
            <div>
              <label className="block text-roulette-gold/80 text-sm">
                Temps d'une session (min):
              </label>
              <NumberField
                disabled={sessionLocked}
                value={timer.duration}
                onChange={setTimer}
              />
            </div>
            <div>
              <label className="block text-roulette-gold/80 text-sm">
                Perte max (%):
              </label>
              <NumberField
                decimal
                disabled={sessionLocked}
                value={limits.maxLoss}
                onChange={setMaxLoss}
              />
            </div>
            <div>
              <label className="block text-roulette-gold/80 text-sm">
                Objectif gain (%):
              </label>
              <NumberField
                decimal
                disabled={sessionLocked}
                value={limits.targetProfit}
                onChange={setTargetProfit}
              />
            </div>
          </div>
        </div>

        <div className="mb-4 court:mb-2">
          <div className="flex flex-wrap justify-between items-center">
            <h3 className="font-semibold mb-2 court:mb-1 text-roulette-gold">
              Gestion de la session
            </h3>
            {isPlaying && (
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm text-white">
                  {timer.remaining > 0
                    ? `Temps restant : ${formatDuration(timer.remaining)}`
                    : overtimeRemaining > 0
                    ? `Temps supplémentaire : ${formatDuration(overtimeRemaining)}`
                    : "Entrez le dernier numéro"}
                </span>
                <button
                  onClick={pausedAt ? endPause : pause}
                  disabled={pauseRemaining === 0}
                  title={`Pause disponible : ${formatDuration(pauseRemaining)}`}
                  className={`text-sm px-2 rounded border border-roulette-gold/50 hover:border-roulette-gold disabled:opacity-40 disabled:cursor-not-allowed ${
                    pausedAt
                      ? "bg-roulette-gold text-black font-bold"
                      : "text-white"
                  }`}
                >
                  {pausedAt
                    ? `Fin de la pause (${formatDuration(pauseRemaining)})`
                    : "Pause"}
                </button>
              </div>
            )}
          </div>
          {/* Colonnes de 5 méthodes, les suivantes en faisant défiler */}
          <div className="bg-roulette-roi/30 border border-roulette-gold/30 rounded-lg p-4 court:p-2 grid grid-flow-col grid-rows-[repeat(5,auto)] auto-cols-[minmax(max-content,50%)] gap-y-2 court:gap-y-1 overflow-x-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-roulette-gold/80">
            {getSortedMethods().map((method: Method) => (
              <div
                key={method.id}
                className="flex items-center gap-2 pr-4 text-sm text-white whitespace-nowrap"
              >
                <div
                  className={`w-3 h-3 shrink-0 rounded-full border ${
                    !pendingMethods.includes(method.id)
                      ? "border-red-500 bg-red-900/20"
                      : running.some((game) => game.methodId === method.id)
                      ? "border-green-500 bg-green-400"
                      : "border-green-500 bg-green-900/20"
                  }`}
                />
                <span>{method.name}</span>
                {waiting.includes(method.id) && (
                  <span className="text-white/50">prête, attend une place</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Boutons */}
        <div className="flex flex-wrap justify-between gap-2">
          <div className="flex gap-2">
            <button
              className={`bg-roulette-green text-white px-4 court:px-3 py-2 court:py-1.5 rounded border border-roulette-gold/30 hover:border-roulette-gold ${
                sessionLocked || waitSeconds > 0
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
              onClick={togglePlay}
              disabled={sessionLocked || waitSeconds > 0}
            >
              Démarrer
            </button>
            {isPlaying && (
              <button
                className="bg-roulette-red text-white px-4 court:px-3 py-2 court:py-1.5 rounded border border-roulette-gold/30 hover:border-roulette-gold"
                onClick={() => setStopOpen(true)}
              >
                Arrêter la session
              </button>
            )}
            <button
              className="bg-gray-700 text-white px-4 court:px-3 py-2 court:py-1.5 rounded border border-roulette-gold/30 hover:border-roulette-gold"
              onClick={() => setResetOpen(true)}
            >
              Réinitialiser
            </button>
          </div>
          {!sessionLocked && (
            <button
              className="bg-roulette-navy text-white px-4 court:px-3 py-2 court:py-1.5 rounded border border-roulette-gold/30 hover:border-roulette-gold"
              onClick={() => setMethodsModalOpen(true)}
            >
              Sélectionner les méthodes
            </button>
          )}
        </div>
      </div>

      {/* Section historique et stats */}
      <div className="border-2 border-roulette-gold/30 p-4 court:p-3 rounded-lg flex-1 min-w-0 min-h-0 flex flex-col order-3">
        <div className="flex gap-4 court:gap-3 mb-4 court:mb-2">
          <button
            className={`text-roulette-gold/80 px-2 court:px-1 py-2 court:py-1 text-sm ${
              activeTab === "history" ? "border-b-2 border-roulette-gold" : ""
            }`}
            onClick={() => setActiveTab("history")}
          >
            Historique
          </button>
          <button
            className={`text-roulette-gold/80 px-2 court:px-1 py-2 court:py-1 text-sm ${
              activeTab === "stats" ? "border-b-2 border-roulette-gold" : ""
            }`}
            onClick={() => setActiveTab("stats")}
          >
            Statistiques des méthodes
          </button>
          <button
            className={`text-roulette-gold/80 px-2 court:px-1 py-2 court:py-1 text-sm ${
              activeTab === "trends" ? "border-b-2 border-roulette-gold" : ""
            }`}
            onClick={() => setActiveTab("trends")}
          >
            Tendances de la session
          </button>
        </div>

        <div className="bg-roulette-roi p-4 court:p-2 rounded h-48 large:h-auto large:flex-1 large:min-h-0">
          {activeTab === "history" && <HistoryDisplay />}
          {activeTab === "stats" && <MethodStats />}
          {activeTab === "trends" && <SessionTrends />}
        </div>
      </div>

      {/* Composant de configuration */}
      {configMethodId && (
        <MethodConfig
          key={configMethodId}
          methodId={configMethodId}
          onClose={() => setConfigMethodId(null)}
          onNavigate={setConfigMethodId}
        />
      )}

      {resetOpen && (
        <ConfirmModal
          title="Réinitialiser la session ?"
          confirmLabel="Réinitialiser"
          onConfirm={() => {
            reset();
            setResetOpen(false);
          }}
          onClose={() => setResetOpen(false)}
        >
          {isPlaying && (
            <p className="font-bold">
              La session en cours sera arrêtée, et l'attente avant la prochaine
              commencera.
            </p>
          )}
          <p>
            Seront effacés : l'historique des numéros, les statistiques et les
            tendances de la session.
          </p>
          <p className="text-white/70">
            Ne changent pas : le capital, tous vos réglages, vos méthodes et les
            statistiques toutes sessions confondues.
          </p>
        </ConfirmModal>
      )}

      {stopOpen && isPlaying && (
        <ConfirmModal
          title="Arrêter la session ?"
          confirmLabel="Continuer à jouer"
          onConfirm={() => setStopOpen(false)}
          cancelLabel="Arrêter la session"
          onClose={() => {
            stopSession("user");
            setStopOpen(false);
          }}
        >
          {stake > 0 && (
            <>
              <p>
                Vos dernières mises ({formatEuros(stake)}) seront remboursées.
              </p>
              <p className="font-bold">
                Si elles sont déjà posées au casino, attendez le numéro et
                entrez-le avant d'arrêter.
              </p>
            </>
          )}
          <p className="text-white/70">
            L'attente avant la prochaine session commencera.
          </p>
        </ConfirmModal>
      )}

      {timeUpOpen ? (
        <TimeUpModal />
      ) : (
        riskyStake !== null && <RiskModal stake={riskyStake} />
      )}

      <SetupModal onConfigure={setConfigMethodId} />

      <MethodsModal
        isOpen={methodsModalOpen}
        onClose={() => setMethodsModalOpen(false)}
        setConfigMethodId={setConfigMethodId}
      />
    </div>
  );
};

export default MethodManager;
