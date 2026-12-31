import { create } from "zustand";
import { MethodEngine } from "../methods/types";
import { Martingale, RiskLevel } from "../types/methodsTypes";
import { getSixain, round } from "../utils/rouletteUtils";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodConfigStore } from "./useMethodConfigStore";

export interface SixainGame {
  sixain: number;
  absence: number; // Tours depuis sa dernière sortie
  coup: number; // 0 = pas encore joué
  balance: number; // Gains moins mises depuis le début du jeu sur ce sixain
}

interface SixainsStore {
  games: SixainGame[];
}

export const ABSENCE_TO_PLAY = 4;

// Multiplicateurs : coups 1 à 5, 6 à 10, 11 à 15, puis au-delà
const MULTIPLIERS: Record<RiskLevel, Record<Martingale, number[]>> = {
  bas: {
    progressive: [1, 2, 3, 4],
    classique: [1, 2, 4, 8],
    dalembert: [1, 2, 3, 4],
  },
  moyen: {
    progressive: [1, 3, 6, 9],
    classique: [1, 2, 4, 8],
    dalembert: [1, 2, 4, 6],
  },
  haut: {
    progressive: [1, 4, 8, 12],
    classique: [1, 3, 9, 27],
    dalembert: [1, 3, 6, 9],
  },
};

export const useSixainsStore = create<SixainsStore>(() => ({ games: [] }));

export const getSixainBet = (coup: number): number => {
  const { betUnit, risk, martingale } = useMethodConfigStore
    .getState()
    .getMethodConfig("sixains");
  const level = Math.min(Math.ceil(coup / 5), 4) - 1;
  return round(betUnit * MULTIPLIERS[risk][martingale][level]);
};

// Nombre de tours depuis la dernière sortie de chaque sixain
const getAbsence = (sixain: number): number => {
  const { history } = useCommonMethodsStore.getState();
  const last = history.map((s) => getSixain(s.number)).lastIndexOf(sixain);
  return history.length - 1 - last;
};

// Un sixain assez absent entre en jeu
const refresh = (game: SixainGame): SixainGame => {
  const absence = getAbsence(game.sixain);
  const isStarting = game.coup === 0 && absence >= ABSENCE_TO_PLAY;
  return { ...game, absence, coup: isStarting ? 1 : game.coup };
};

// Résultat du tour : on joue le sixain jusqu'à ce qu'il soit en bénéfice
const settle = (game: SixainGame, number: number): SixainGame => {
  if (game.coup === 0) return game;
  const bet = getSixainBet(game.coup);
  const winnings = game.sixain === getSixain(number) ? bet * 6 : 0;
  const balance = round(game.balance + winnings - bet);
  return balance > 0
    ? { ...game, coup: 0, balance: 0 }
    : { ...game, coup: game.coup + 1, balance };
};

export const sixainsEngine: MethodEngine = {
  getMaxBets: () => 6,
  start: () =>
    useSixainsStore.setState({
      games: [1, 2, 3, 4, 5, 6].map((sixain) =>
        refresh({ sixain, absence: 0, coup: 0, balance: 0 })
      ),
    }),
  observe: () =>
    useSixainsStore.setState(({ games }) => ({ games: games.map(refresh) })),
  getBets: () =>
    useSixainsStore
      .getState()
      .games.filter((game) => game.coup > 0)
      .map((game) => ({
        type: "sixain",
        value: game.sixain,
        amount: getSixainBet(game.coup),
      })),
  next: (number) =>
    useSixainsStore.setState(({ games }) => ({
      games: games.map((game) => refresh(settle(game, number))),
    })),
};
