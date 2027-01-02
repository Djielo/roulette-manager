import { create, StoreApi, UseBoundStore } from "zustand";
import { getNet, PAYOUTS } from "../methods/bets";
import { Bet, MethodEngine } from "../methods/types";
import { RiskLevel } from "../types/methodsTypes";
import { round } from "../utils/rouletteUtils";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { getMinGain, useMethodConfigStore } from "./useMethodConfigStore";

// Un jeu de la méthode : ce qu'il mise au prochain tour, en pièces
export interface SignalGame {
  label: string;
  bets: Bet[];
}

interface SignalStore {
  from: number; // Numéros déjà sortis au début de la partie
  total: number; // Gains moins mises de la partie, en pièces
}

interface SignalRules {
  id: string;
  waiting: string; // Ce qu'on attend quand il n'y a rien à jouer
  getMaxBets: () => number;
  // Mises d'après les numéros sortis ; from : combien l'étaient avant la partie
  getGames: (numbers: number[], from: number) => SignalGame[];
}

export interface SignalMethod {
  id: string;
  waiting: string;
  useStore: UseBoundStore<StoreApi<SignalStore>>;
  getGames: () => SignalGame[];
  engine: MethodEngine;
}

// En combien de gains on veut atteindre le gain voulu, selon le risque
const WINS: Record<RiskLevel, number> = { bas: 3, moyen: 2, haut: 1 };

// Méthode qui attend un signal dans les numéros sortis, puis mise. Tout se
// déduit de l'historique ; les mises se multiplient selon ce qui manque à la
// partie pour atteindre le gain voulu.
export function createSignalMethod(rules: SignalRules): SignalMethod {
  const useStore = create<SignalStore>(() => ({ from: 0, total: 0 }));
  const getConfig = () =>
    useMethodConfigStore.getState().getMethodConfig(rules.id);
  const getNumbers = () =>
    useCommonMethodsStore.getState().history.map(({ number }) => number);

  const raise = (bets: Bet[], total: number): Bet[] => {
    const { isGainBased, minGain, risk } = getConfig();
    if (!isGainBased || bets.length === 0) return bets;
    const stake = bets.reduce((sum, bet) => sum + bet.amount, 0);
    const gain =
      Math.min(...bets.map((bet) => PAYOUTS[bet.type] * bet.amount)) - stake;
    const pieces = Math.max(1, Math.ceil((minGain - total) / gain / WINS[risk]));
    return bets.map((bet) => ({ ...bet, amount: bet.amount * pieces }));
  };

  const getRaised = (numbers: number[]): SignalGame[] => {
    const { from, total } = useStore.getState();
    return rules
      .getGames(numbers, from)
      .map((game) => ({ ...game, bets: raise(game.bets, total) }));
  };

  return {
    id: rules.id,
    waiting: rules.waiting,
    useStore,
    getGames: () => getRaised(getNumbers()),
    engine: {
      isEuropeanOnly: true,
      getMaxBets: rules.getMaxBets,
      getTarget: () => getMinGain(rules.id),
      start: () => useStore.setState({ from: getNumbers().length, total: 0 }),
      observe: () => {}, // L'historique suffit
      getBets: () =>
        getRaised(getNumbers())
          .flatMap(({ bets }) => bets)
          .map((bet) => ({
            ...bet,
            amount: round(getConfig().betUnit * bet.amount),
          })),
      // Le numéro est déjà dans l'historique : on reprend les mises d'avant lui
      next: (drawn) => {
        const bets = getRaised(getNumbers().slice(0, -1)).flatMap(
          (game) => game.bets
        );
        useStore.setState(({ total }) => ({
          total: total + getNet(bets, drawn),
        }));
      },
    },
  };
}
