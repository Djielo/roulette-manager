import { create } from "zustand";
import { MethodStats } from "../types/manager";
import { Method } from "../types/methodsTypes";
import { RouletteNumber } from "../types/roulette";
import { round } from "../utils/rouletteUtils";
import { useAppManagerStore } from "./useAppManagerStore";
import { useMethodManagerStore } from "./useMethodManagerStore";

interface SpinHistory {
  number: RouletteNumber;
  timestamp: number;
}

type Stats = Record<string, MethodStats>;

export interface StoreState {
  history: SpinHistory[];
  stats: Stats; // Toutes sessions confondues, jamais effacées
  sessionStats: Stats; // Session en cours, ou dernière session
  methods: Method[];
  cyclicMode: boolean;
  semiAuto: boolean; // Le logiciel lance les méthodes dès qu'elles sont prêtes
  maxRunning: number; // Semi-automatique : méthodes en même temps, au maximum
  pendingMethods: string[]; // Méthodes choisies, dans leur ordre de passage
}

export interface StoreActions {
  addSpin: (number: RouletteNumber) => void;
  recordGame: (methodId: string, result: number) => void;
  toggleCyclicMode: () => void;
  setSemiAuto: (value: boolean) => void;
  setMaxRunning: (value: number) => void;
  reorderMethods: (startIndex: number, endIndex: number) => void;
  setPendingMethods: (methods: string[]) => void;
  getSortedMethods: () => Method[];
  resetSession: () => void;
  resetAllStats: () => void;
}

const DEFAULT_METHODS: Method[] = [
  { id: "chasse", name: "Chasse aux Numéros" },
  { id: "sdc", name: "SDC" },
  { id: "sixains", name: "Tiers sur Sixains" },
  { id: "chevaux", name: "Tiers sur Chevaux" },
  { id: "booster", name: "Capital Booster" },
  { id: "yantra", name: "Yantra" },
  { id: "suiveuse", name: "Suiveuse Fétiches" },
  { id: "roby", name: "Roby" },
  { id: "onebot", name: "Onebot" },
  { id: "clapton", name: "Clapton" },
  { id: "neuveine", name: "Neuveine Doublons" },
  { id: "stratus", name: "Chevaux-Stratus" },
  { id: "mutual", name: "Mutual Systema" },
];

const DEFAULT_STATE: StoreState = {
  history: [],
  stats: {},
  sessionStats: {},
  methods: DEFAULT_METHODS,
  cyclicMode: true,
  semiAuto: false,
  maxRunning: 2,
  pendingMethods: [],
};

export const NO_STATS: MethodStats = { wins: 0, losses: 0, draws: 0, profit: 0 };

const addGame = (stats: Stats, methodId: string, result: number): Stats => {
  const { wins, losses, draws, profit } = stats[methodId] ?? NO_STATS;
  return {
    ...stats,
    [methodId]: {
      wins: wins + (result > 0 ? 1 : 0),
      losses: losses + (result < 0 ? 1 : 0),
      draws: draws + (result === 0 ? 1 : 0),
      profit: round(profit + result),
    },
  };
};

export const useCommonMethodsStore = create<StoreState & StoreActions>(
  (set, get) => ({
    ...DEFAULT_STATE,

    addSpin: (number) => {
      const app = useAppManagerStore.getState();
      if (!app.isPlaying) {
        app.showError("Vous devez démarrer le jeu avant de pouvoir jouer");
        return;
      }

      if (app.pausedAt && !useMethodManagerStore.getState().isCatchingUp) {
        app.showError("La session est en pause : cliquez d'abord sur « Fin de la pause »");
        return;
      }

      set((state) => ({
        history: [...state.history, { number, timestamp: Date.now() }],
      }));

      useMethodManagerStore.getState().playNumber(number);
    },

    // Une partie de la méthode est terminée : résultat en euros
    recordGame: (methodId, result) =>
      set(({ stats, sessionStats }) => ({
        stats: addGame(stats, methodId, result),
        sessionStats: addGame(sessionStats, methodId, result),
      })),

    toggleCyclicMode: () => {
      set((state) => ({ cyclicMode: !state.cyclicMode }));
    },

    setSemiAuto: (semiAuto) => set({ semiAuto }),
    setMaxRunning: (maxRunning) => set({ maxRunning }),

    reorderMethods: (startIndex, endIndex) => {
      set((state) => {
        const pendingMethods = [...state.pendingMethods];
        const [moved] = pendingMethods.splice(startIndex, 1);
        pendingMethods.splice(endIndex, 0, moved);
        return { pendingMethods };
      });
    },

    setPendingMethods: (methods) => set({ pendingMethods: methods }),

    // Les méthodes choisies d'abord, dans leur ordre de passage, puis les autres
    getSortedMethods: () => {
      const { methods, pendingMethods } = get();
      return [
        ...pendingMethods.flatMap((id) => methods.filter((m) => m.id === id)),
        ...methods.filter((m) => !pendingMethods.includes(m.id)),
      ];
    },

    // Toutes sessions confondues, la dernière comprise
    resetAllStats: () => set({ stats: {}, sessionStats: {} }),

    resetSession: () => set({ history: [], sessionStats: {} }),
  })
);
