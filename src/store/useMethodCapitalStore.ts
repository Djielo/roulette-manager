// src/store/useMethodCapitalStore.ts
import { create } from "zustand";
import { MethodCapital } from "../types/manager";
import { round } from "../utils/rouletteUtils";
import { useAppManagerStore } from "./useAppManagerStore";

export interface StoreState {
  methodCapital: Record<string, MethodCapital>;
}

export interface StoreActions {
  initializeMethodCapital: (methodId: string) => void;
  deductBets: (methodId: string, bets: { amount: number }[]) => boolean;
  settleBets: (methodId: string, winnings: number) => void;
  refundBets: (methodId: string) => void;
  reset: () => void;
}

export const useMethodCapitalStore = create<StoreState & StoreActions>(
  (set, get) => {
    // Seul endroit où l'argent bouge : la méthode et le gestionnaire restent
    // d'accord, même quand plusieurs méthodes jouent en même temps
    const update = (methodId: string, change: number, stake: number) => {
      const capital = get().methodCapital[methodId];
      const app = useAppManagerStore.getState();
      set((state) => ({
        methodCapital: {
          ...state.methodCapital,
          [methodId]: {
            ...capital,
            current: round(capital.current + change),
            stake,
          },
        },
      }));
      app.setCapital("current", round(app.capital.current + change));
    };

    return {
      methodCapital: {},

      // La méthode démarre avec ce qu'il reste dans le gestionnaire
      initializeMethodCapital: (methodId) => {
        const current = round(useAppManagerStore.getState().capital.current);
        set((state) => ({
          methodCapital: {
            ...state.methodCapital,
            [methodId]: { initial: current, current, stake: 0 },
          },
        }));
      },

      // Pose les mises ; renvoie false si le capital ne suffit pas
      deductBets: (methodId, bets) => {
        const capital = get().methodCapital[methodId];
        const total = round(bets.reduce((sum, bet) => sum + bet.amount, 0));
        const available = useAppManagerStore.getState().capital.current;
        if (!capital || total > available) return false;
        update(methodId, -total, total);
        return true;
      },

      // Le numéro est sorti : les gains, mises gagnantes comprises, sont versés
      settleBets: (methodId, winnings) => {
        const capital = get().methodCapital[methodId];
        if (capital) update(methodId, winnings, 0);
      },

      refundBets: (methodId) => {
        const capital = get().methodCapital[methodId];
        if (capital?.stake) update(methodId, capital.stake, 0);
      },

      reset: () => set({ methodCapital: {} }),
    };
  }
);
