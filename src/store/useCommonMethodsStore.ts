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
  addStats: (methodId: string, added: Partial<MethodStats>) => void;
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

// Dernière sélection, reprise à l'ouverture de la page
const saved = loadSetup();

export const useCommonMethodsStore = create<StoreState & StoreActions>(
  (set, get) => ({
    ...DEFAULT_STATE,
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
      get().addStats(activeMethodId, { spinsCount: 1 });

      useMethodManagerStore.getState().playNumber(activeMethodId, number);
    },

    addStats: (methodId, { wins = 0, losses = 0, profit = 0, spinsCount = 0 }) => {
      set((state) => {
        const stats = state.stats[methodId];
        return {
          stats: {
            ...state.stats,
            [methodId]: {
              wins: (stats?.wins ?? 0) + wins,
              losses: (stats?.losses ?? 0) + losses,
              profit: (stats?.profit ?? 0) + profit,
              spinsCount: (stats?.spinsCount ?? 0) + spinsCount,
            },
          },
        };
      });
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

    reset: () => set(DEFAULT_STATE),
  })
);
