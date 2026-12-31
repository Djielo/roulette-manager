// src/store/useMethodCapitalStore.ts
import { create } from "zustand";
import { MethodCapital } from "../types/manager";
import { useAppManagerStore } from "./useAppManagerStore";

// Arrondi au centime
const round = (num: number): number => Number(num.toFixed(2));

export interface StoreState {
  methodCapital: Record<string, MethodCapital>;
}

export interface StoreActions {
  initializeMethodCapital: (methodId: string) => void;
  deductBets: (methodId: string, bets: { amount: number }[]) => boolean;
  settleBets: (methodId: string, winningBet: number) => void;
  refundBets: (methodId: string) => void;
  reset: () => void;
}

export const useMethodCapitalStore = create<StoreState & StoreActions>(
  (set, get) => {
    // Seul endroit où l'argent bouge : la méthode et le gestionnaire restent d'accord
    const update = (methodId: string, current: number, stake: number) => {
      const capital = get().methodCapital[methodId];
      set((state) => ({
        methodCapital: {
          ...state.methodCapital,
          [methodId]: { ...capital, current: round(current), stake },
        },
      }));
      useAppManagerStore.getState().setCapital("current", round(current));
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
        if (!capital || total > capital.current) return false;
        update(methodId, capital.current - total, total);
        return true;
      },

      // Un numéro plein gagnant rapporte 35 fois la mise, plus la mise rendue
      settleBets: (methodId, winningBet) => {
        const capital = get().methodCapital[methodId];
        if (capital) update(methodId, capital.current + winningBet * 36, 0);
      },

      refundBets: (methodId) => {
        const capital = get().methodCapital[methodId];
        if (capital?.stake) {
          update(methodId, capital.current + capital.stake, 0);
        }
      },

      reset: () => set({ methodCapital: {} }),
    };
  }
);
