// src/store/useMethodManagerStore.ts
import { create } from "zustand";
import { getEngine } from "../methods";
import { getWinnings } from "../methods/bets";
import { Bet } from "../methods/types";
import { useAppManagerStore } from "./useAppManagerStore";
import { NO_STATS, useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodCapitalStore } from "./useMethodCapitalStore";

// Une méthode en jeu
export interface RunningMethod {
  methodId: string;
  bets: Bet[]; // Mises posées pour le prochain numéro
  playedTours: number; // Tours misés dans la partie en cours
}

export interface StoreState {
  running: RunningMethod[]; // Une seule en manuel, plusieurs en semi-automatique
  waiting: string[]; // Semi-automatique : prêtes, mais sans place libre
  isCatchingUp: boolean; // On note des numéros sortis sans avoir misé
}

export interface StoreActions {
  startSession: () => void;
  finishGames: () => void;
  toggleCatchUp: () => void;
  putBets: (isAccepted?: boolean) => void;
  takeBetsBack: () => void;
  playNumber: (number: number) => void;
}

// Gagné ou perdu par la méthode depuis le début de sa partie
const getResult = (methodId: string): number => {
  const { initial, current } =
    useMethodCapitalStore.getState().methodCapital[methodId];
  return Number((current - initial).toFixed(2));
};

// La méthode a atteint son bénéfice, ou s'arrête d'elle-même
const isGameOver = (methodId: string): boolean => {
  const { getTarget, isFinished } = getEngine(methodId);
  const result = getResult(methodId);
  const isWon = getTarget ? result >= getTarget() : result > 0;
  return isWon || Boolean(isFinished?.());
};

const DEFAULT_STATE: StoreState = {
  running: [],
  waiting: [],
  isCatchingUp: false,
};

export const useMethodManagerStore = create<StoreState & StoreActions>(
  (set, get) => {
    // isAccepted : le joueur accepte de risquer plus que sa perte max
    const putBets = (isAccepted = false) => {
      const running = get().running.map((game) => ({
        ...game,
        bets: getEngine(game.methodId).getBets(),
      }));
      const stake = running
        .flatMap((game) => game.bets)
        .reduce((sum, bet) => sum + bet.amount, 0);
      if (stake > 0 && !isAccepted) {
        if (useAppManagerStore.getState().askRisk(stake)) return;
      }
      set({ running });
      const { deductBets } = useMethodCapitalStore.getState();
      if (!running.every((game) => deductBets(game.methodId, game.bets))) {
        useAppManagerStore.getState().stopSession("capital");
      }
    };

    // Une fois le temps écoulé, ou si le casino a l'air fermé au gain, on
    // demande d'abord s'il faut continuer
    const placeBets = () => {
      const { askTimeUp, askClosed } = useAppManagerStore.getState();
      if (!askTimeUp() && !askClosed()) putBets();
    };

    const takeBetsBack = () => {
      const { refundBets } = useMethodCapitalStore.getState();
      get().running.forEach((game) => refundBets(game.methodId));
      set({ running: get().running.map((game) => ({ ...game, bets: [] })) });
    };

    const startMethod = (methodId: string) => {
      useMethodCapitalStore.getState().initializeMethodCapital(methodId);
      getEngine(methodId).start();
      set({ running: [...get().running, { methodId, bets: [], playedTours: 0 }] });
    };

    // Fin d'une partie : résultat compté, méthode retirée du jeu
    const finishGame = ({ methodId, playedTours }: RunningMethod) => {
      useMethodCapitalStore.getState().refundBets(methodId);
      // Une partie arrêtée avant la première mise jouée ne compte pas
      if (playedTours > 0) {
        useCommonMethodsStore
          .getState()
          .recordGame(methodId, getResult(methodId));
      }
      set({ running: get().running.filter((g) => g.methodId !== methodId) });
    };

    // Manuel : méthode suivante dans l'ordre choisi, ou retour à la première
    const startNextMethod = (previousId: string) => {
      const { pendingMethods, cyclicMode } = useCommonMethodsStore.getState();
      const index = pendingMethods.indexOf(previousId);
      const next =
        pendingMethods[index + 1] ?? (cyclicMode ? pendingMethods[0] : null);

      if (next) startMethod(next);
      else useAppManagerStore.getState().stopSession("methodsDone");
    };

    // Semi-automatique : les places libres vont aux méthodes prêtes à miser.
    // D'abord celle qui a le moins joué dans la session, puis celle qui demande
    // le moins de mises.
    const startReadyMethods = () => {
      const { pendingMethods, maxRunning, sessionStats } =
        useCommonMethodsStore.getState();
      const isRunning = (id: string) =>
        get().running.some((game) => game.methodId === id);
      const countGames = (id: string) => {
        const { wins, losses, draws } = sessionStats[id] ?? NO_STATS;
        return wins + losses + draws;
      };

      const ready = pendingMethods
        .filter((id) => !isRunning(id) && (getEngine(id).isReady?.() ?? true))
        .map((id) => {
          getEngine(id).start(); // Relit les derniers numéros sortis
          return {
            id,
            games: countGames(id),
            bets: getEngine(id).getBets().length,
          };
        })
        .filter(({ bets }) => bets > 0)
        .sort((a, b) => a.games - b.games || a.bets - b.bets)
        .map(({ id }) => id);

      const free = Math.max(0, maxRunning - get().running.length);
      ready.slice(0, free).forEach(startMethod);
      set({ waiting: ready.slice(free) });
    };

    return {
      ...DEFAULT_STATE,
      putBets,
      takeBetsBack,

      startSession: () => {
        set(DEFAULT_STATE);
        const { semiAuto, pendingMethods } = useCommonMethodsStore.getState();
        if (semiAuto) return; // Rien à jouer avant les premiers numéros
        startMethod(pendingMethods[0]);
        placeBets();
      },

      // Fin de session : toutes les parties s'arrêtent, mises rendues
      finishGames: () => {
        get().running.forEach(finishGame);
        set(DEFAULT_STATE);
      },

      // Numéros manqués : mises reprises le temps de les noter, puis reposées
      toggleCatchUp: () => {
        const isCatchingUp = !get().isCatchingUp;
        set({ isCatchingUp });
        if (isCatchingUp) {
          takeBetsBack();
          return;
        }
        if (useCommonMethodsStore.getState().semiAuto) startReadyMethods();
        placeBets();
      },

      // Un numéro est sorti : on règle les mises, puis les méthodes avancent
      playNumber: (number) => {
        if (get().isCatchingUp) {
          get().running.forEach((game) => getEngine(game.methodId).observe());
          return;
        }

        const { settleBets } = useMethodCapitalStore.getState();
        const running = get().running.map((game) => {
          if (game.bets.length === 0) return game;
          settleBets(game.methodId, getWinnings(game.bets, number));
          return { ...game, bets: [], playedTours: game.playedTours + 1 };
        });
        set({ running });
        running.forEach((game) => getEngine(game.methodId).next(number));

        if (useAppManagerStore.getState().checkLimits()) return;

        // Une méthode s'arrête une fois son bénéfice atteint, les autres continuent
        const finished = running.filter((game) => isGameOver(game.methodId));
        finished.forEach(finishGame);

        if (useCommonMethodsStore.getState().semiAuto) startReadyMethods();
        else if (finished.length > 0) startNextMethod(finished[0].methodId);
        placeBets();
      },
    };
  }
);
