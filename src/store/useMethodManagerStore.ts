// src/store/useMethodManagerStore.ts
import { create } from "zustand";
import { useAppManagerStore } from "./useAppManagerStore";
import { useChasseStore } from "./useChasseStore";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodCapitalStore } from "./useMethodCapitalStore";
import { useMethodConfigStore } from "./useMethodConfigStore";

export interface StoreActions {
  startFirstMethod: () => void;
  finishGame: () => void;
  switchToNextMethod: (currentMethodId: string) => void;
  playNumber: (methodId: string, number: number) => void;
}

const isReady = (methodId: string) =>
  useCommonMethodsStore
    .getState()
    .methods.some((m) => m.id === methodId && m.ready);

// Pose les mises du prochain tour si la méthode est en phase de jeu
const placeBets = (methodId: string) => {
  const { phase, selectedNumbers } = useChasseStore.getState().chasseState;
  if (methodId !== "chasse" || phase !== "play") return;

  const { betUnit } = useMethodConfigStore.getState().getMethodConfig(methodId);
  const placed = useMethodCapitalStore
    .getState()
    .deductBets(methodId, selectedNumbers.map(() => ({ amount: betUnit })));
  if (!placed) useAppManagerStore.getState().stopSession("capital");
};

const startMethod = (methodId: string) => {
  useCommonMethodsStore.getState().setActiveMethod(methodId);
  useMethodCapitalStore.getState().initializeMethodCapital(methodId);
  if (methodId === "chasse") useChasseStore.getState().initializeChasse();
  placeBets(methodId);
};

export const useMethodManagerStore = create<StoreActions>((_set, get) => ({
  startFirstMethod: () => {
    const first = useCommonMethodsStore.getState().pendingMethods.find(isReady);
    if (first) startMethod(first);
  },

  // Fin de la partie en cours : mises rendues, résultat compté, panneau vidé
  finishGame: () => {
    const { activeMethodId, recordGame, setActiveMethod } =
      useCommonMethodsStore.getState();
    if (!activeMethodId) return;

    useMethodCapitalStore.getState().refundBets(activeMethodId);
    const { initial, current } =
      useMethodCapitalStore.getState().methodCapital[activeMethodId];
    // Une partie arrêtée avant le premier tour de jeu ne compte pas
    if (useChasseStore.getState().chasseState.playCount > 0) {
      recordGame(activeMethodId, Number((current - initial).toFixed(2)));
    }
    setActiveMethod(null);
  },

  // Méthode suivante dans l'ordre choisi ; en mode cyclique, on repart du début
  switchToNextMethod: (currentMethodId) => {
    get().finishGame();
    const { pendingMethods, cyclicMode } = useCommonMethodsStore.getState();
    const index = pendingMethods.indexOf(currentMethodId);
    const following = pendingMethods.slice(index + 1);
    if (cyclicMode) following.push(...pendingMethods.slice(0, index + 1));

    const next = following.find(isReady);
    if (next) startMethod(next);
    else useAppManagerStore.getState().stopSession("methodsDone");
  },

  // Fait avancer la méthode active après la sortie d'un numéro
  playNumber: (methodId, number) => {
    if (methodId !== "chasse") return;
    const chasse = useChasseStore.getState();
    const { phase, selectedNumbers } = chasse.chasseState;

    if (phase === "play") {
      const { betUnit } = useMethodConfigStore
        .getState()
        .getMethodConfig(methodId);
      const won = selectedNumbers.includes(number);
      useMethodCapitalStore.getState().settleBets(methodId, won ? betUnit : 0);
      chasse.decrementPlayTours();
    } else {
      chasse.updateChasseState();
    }

    if (useAppManagerStore.getState().checkLimits()) return;

    if (useChasseStore.getState().chasseState.phase === "finished") {
      get().switchToNextMethod(methodId);
    } else {
      placeBets(methodId);
    }
  },
}));
