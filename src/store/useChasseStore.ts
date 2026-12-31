import { create } from "zustand";
import { MethodEngine } from "../methods/types";
import { ChasseMethodState, chasseActions } from "../types/methods/chasse";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodConfigStore } from "./useMethodConfigStore";

export interface StoreState {
  chasseState: ChasseMethodState;
}

export interface StoreActions {
  initializeChasse: () => void;
  updateChasseState: () => void;
  decrementPlayTours: () => void;
}

// État calculé à partir des 24 derniers numéros sortis
const observe = (): ChasseMethodState => {
  const state: ChasseMethodState = {
    phase: "observation",
    observationCount: 0,
    playCount: 0,
    remainingObservationTours: 24,
    remainingPlayTours: 12,
    numberCounts: {},
    selectedNumbers: [],
    displayedNumbers: [],
  };
  const history = useCommonMethodsStore.getState().history;
  chasseActions.analyzeHistory(
    state,
    history.map((spin) => spin.number)
  );
  return state;
};

export const useChasseStore = create<StoreState & StoreActions>((set) => ({
  chasseState: {
    phase: "observation",
    observationCount: 0,
    playCount: 0,
    remainingObservationTours: 24,
    remainingPlayTours: 12,
    numberCounts: {},
    selectedNumbers: [],
    displayedNumbers: [],
  },

  initializeChasse: () => set({ chasseState: observe() }),

  // Phase d'observation : un nouveau numéro vient d'entrer dans l'historique
  updateChasseState: () => set({ chasseState: observe() }),

  decrementPlayTours: () => {
    set(({ chasseState }) => {
      const remainingPlayTours = chasseState.remainingPlayTours - 1;
      return {
        chasseState: {
          ...chasseState,
          remainingPlayTours,
          playCount: chasseState.playCount + 1,
          phase: remainingPlayTours === 0 ? "finished" : "play",
        },
      };
    });
  },
}));

export const chasseEngine: MethodEngine = {
  start: () => useChasseStore.getState().initializeChasse(),
  getBets: () => {
    const { phase, selectedNumbers } = useChasseStore.getState().chasseState;
    if (phase !== "play") return [];
    const { betUnit } = useMethodConfigStore
      .getState()
      .getMethodConfig("chasse");
    return selectedNumbers.map((value) => ({
      type: "number",
      value,
      amount: betUnit,
    }));
  },
  next: () => {
    const { chasseState, decrementPlayTours, updateChasseState } =
      useChasseStore.getState();
    if (chasseState.phase === "play") decrementPlayTours();
    else updateChasseState();
  },
  observe: () => {
    const { chasseState, updateChasseState } = useChasseStore.getState();
    if (chasseState.phase === "observation") updateChasseState();
  },
  getMaxBets: () => 3,
  isFinished: () =>
    useChasseStore.getState().chasseState.phase === "finished",
};
