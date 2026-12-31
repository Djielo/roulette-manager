// src/store/useMethodManagerStore.ts
import { create } from "zustand";
import { getEngine } from "../methods";
import { getWinnings } from "../methods/bets";
import { Bet } from "../methods/types";
import { useAppManagerStore } from "./useAppManagerStore";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodCapitalStore } from "./useMethodCapitalStore";

export interface StoreState {
  bets: Bet[]; // Mises posées pour le prochain numéro
  playedTours: number; // Tours misés dans la partie en cours
  isCatchingUp: boolean; // On note des numéros sortis sans avoir misé
}

export interface StoreActions {
  startFirstMethod: () => void;
  finishGame: () => void;
  toggleCatchUp: () => void;
  replaceBets: () => void;
  switchToNextMethod: (currentMethodId: string) => void;
  playNumber: (methodId: string, number: number) => void;
}

// Gagné ou perdu par la méthode depuis le début de sa partie
const getResult = (methodId: string): number => {
  const { initial, current } =
    useMethodCapitalStore.getState().methodCapital[methodId];
  return Number((current - initial).toFixed(2));
};

const DEFAULT_STATE: StoreState = {
  bets: [],
  playedTours: 0,
  isCatchingUp: false,
};

export const useMethodManagerStore = create<StoreState & StoreActions>(
  (set, get) => {
    const placeBets = (methodId: string) => {
      const bets = getEngine(methodId).getBets();
      set({ bets });
      if (!useMethodCapitalStore.getState().deductBets(methodId, bets)) {
        useAppManagerStore.getState().stopSession("capital");
      }
    };

    const startMethod = (methodId: string) => {
      set({ playedTours: 0 });
      useCommonMethodsStore.getState().setActiveMethod(methodId);
      useMethodCapitalStore.getState().initializeMethodCapital(methodId);
      getEngine(methodId).start();
      placeBets(methodId);
    };

    return {
      ...DEFAULT_STATE,

      startFirstMethod: () => {
        startMethod(useCommonMethodsStore.getState().pendingMethods[0]);
      },

      // Fin de la partie en cours : mises rendues, résultat compté, panneau vidé
      finishGame: () => {
        const { activeMethodId, recordGame, setActiveMethod } =
          useCommonMethodsStore.getState();
        if (!activeMethodId) return;

        useMethodCapitalStore.getState().refundBets(activeMethodId);
        // Une partie arrêtée avant la première mise jouée ne compte pas
        if (get().playedTours > 0) {
          recordGame(activeMethodId, getResult(activeMethodId));
        }
        set({ bets: [], isCatchingUp: false });
        setActiveMethod(null);
      },

      // Numéros manqués : mises reprises le temps de les noter, puis reposées
      toggleCatchUp: () => {
        const { activeMethodId } = useCommonMethodsStore.getState();
        if (!activeMethodId) return;
        const isCatchingUp = !get().isCatchingUp;
        set({ isCatchingUp });
        if (isCatchingUp) {
          useMethodCapitalStore.getState().refundBets(activeMethodId);
          set({ bets: [] });
        } else {
          placeBets(activeMethodId);
        }
      },

      // Changement de table : les mises sont reprises puis reposées
      replaceBets: () => {
        const { activeMethodId } = useCommonMethodsStore.getState();
        if (!activeMethodId || get().isCatchingUp) return;
        useMethodCapitalStore.getState().refundBets(activeMethodId);
        placeBets(activeMethodId);
      },

      // Méthode suivante dans l'ordre choisi ; en mode cyclique, on repart du début
      switchToNextMethod: (currentMethodId) => {
        get().finishGame();
        const { pendingMethods, cyclicMode } = useCommonMethodsStore.getState();
        const index = pendingMethods.indexOf(currentMethodId);
        const next =
          pendingMethods[index + 1] ?? (cyclicMode ? pendingMethods[0] : null);

        if (next) startMethod(next);
        else useAppManagerStore.getState().stopSession("methodsDone");
      },

      // Un numéro est sorti : on règle les mises, puis la méthode avance
      playNumber: (methodId, number) => {
        const { bets, playedTours, isCatchingUp } = get();
        const engine = getEngine(methodId);
        if (isCatchingUp) {
          engine.observe();
          return;
        }

        if (bets.length > 0) {
          useMethodCapitalStore
            .getState()
            .settleBets(methodId, getWinnings(bets, number));
          set({ playedTours: playedTours + 1 });
        }
        engine.next(number);

        if (useAppManagerStore.getState().checkLimits()) return;

        // Dès que la méthode est en bénéfice, on passe à la suivante
        if (getResult(methodId) > 0 || engine.isFinished?.()) {
          get().switchToNextMethod(methodId);
        } else {
          placeBets(methodId);
        }
      },
    };
  }
);
