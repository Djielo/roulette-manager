import { create } from "zustand";
import { MethodStats } from "../types/manager";
import { Method } from "../types/methodsTypes";
import { RouletteNumber } from "../types/roulette";
import { loadSetup } from "../utils/savedSetup";
import { useAppManagerStore } from "./useAppManagerStore";
import { useMethodManagerStore } from "./useMethodManagerStore";

interface SpinHistory {
  number: RouletteNumber;
  timestamp: number;
  methodId: string | null;
}

export interface StoreState {
  history: SpinHistory[];
  stats: Record<string, MethodStats>;
  methods: Method[];
  activeMethodId: string | null;
  cyclicMode: boolean;
  pendingMethods: string[]; // Méthodes choisies, dans leur ordre de passage
}

export interface StoreActions {
  addSpin: (number: RouletteNumber) => void;
  recordGame: (methodId: string, result: number) => void;
  setActiveMethod: (id: string | null) => void;
  toggleCyclicMode: () => void;
  reorderMethods: (startIndex: number, endIndex: number) => void;
  setPendingMethods: (methods: string[]) => void;
  getSortedMethods: () => Method[];
  reset: () => void;
}

// Passer "ready" à true quand la méthode est programmée
const DEFAULT_METHODS: Method[] = [
  { id: "chasse", name: "Chasse aux Numéros", ready: true },
  { id: "sdc", name: "SDC", ready: false },
  { id: "sixains", name: "Tiers sur Sixains", ready: false },
];

const DEFAULT_STATE: StoreState = {
  history: [],
  stats: {},
  methods: DEFAULT_METHODS,
  activeMethodId: null,
  cyclicMode: true,
  pendingMethods: [],
};

export const NO_STATS: MethodStats = { wins: 0, losses: 0, draws: 0, profit: 0 };

// Statistiques gardées dans le navigateur jusqu'à la réinitialisation
const STATS_KEY = "methodStats";
const loadStats = (): Record<string, MethodStats> => {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY) ?? "{}");
  } catch {
    return {};
  }
};

// Dernière sélection, reprise à l'ouverture de la page
const saved = loadSetup();

export const useCommonMethodsStore = create<StoreState & StoreActions>(
  (set, get) => ({
    ...DEFAULT_STATE,
    stats: loadStats(),
    cyclicMode: saved?.cyclicMode ?? DEFAULT_STATE.cyclicMode,
    pendingMethods: (saved?.pendingMethods ?? []).filter((id) =>
      DEFAULT_METHODS.some((m) => m.id === id)
    ),

    addSpin: (number) => {
      const app = useAppManagerStore.getState();
      const { activeMethodId } = get();
      if (!app.isPlaying || !activeMethodId) {
        app.showError("Vous devez démarrer le jeu avant de pouvoir jouer");
        return;
      }

      set((state) => ({
        history: [
          ...state.history,
          { number, timestamp: Date.now(), methodId: activeMethodId },
        ],
      }));

      useMethodManagerStore.getState().playNumber(activeMethodId, number);
    },

    // Une partie de la méthode est terminée : résultat en euros
    recordGame: (methodId, result) => {
      const stats = get().stats[methodId] ?? NO_STATS;
      const updated = {
        ...get().stats,
        [methodId]: {
          wins: stats.wins + (result > 0 ? 1 : 0),
          losses: stats.losses + (result < 0 ? 1 : 0),
          draws: stats.draws + (result === 0 ? 1 : 0),
          profit: Number((stats.profit + result).toFixed(2)),
        },
      };
      localStorage.setItem(STATS_KEY, JSON.stringify(updated));
      set({ stats: updated });
    },

    setActiveMethod: (id) => set({ activeMethodId: id }),

    toggleCyclicMode: () => {
      set((state) => ({ cyclicMode: !state.cyclicMode }));
    },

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

    reset: () => {
      localStorage.removeItem(STATS_KEY);
      set(DEFAULT_STATE);
    },
  })
);
