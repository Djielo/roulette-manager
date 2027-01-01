import { create } from "zustand";
import { getWinnings } from "../methods/bets";
import { Bet, MethodEngine } from "../methods/types";
import { getSixain, round } from "../utils/rouletteUtils";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { getMinGain, useMethodConfigStore } from "./useMethodConfigStore";

// Un sixain en jeu, misé avec sa douzaine et sa colonne
export interface SdcGame {
  sixain: number;
  coup: number; // 1 à 9
  balance: number; // Gains moins mises depuis le début du jeu sur ce sixain
}

interface SdcStore {
  remainingObservation: number;
  games: SdcGame[];
}

const OBSERVATION = 10;
export const SDC_PROGRESSION = [1, 1, 1, 2, 3, 5, 8, 15, 30];
const COLUMNS = [2, 1, 3, 2, 1, 3]; // Colonne associée à chaque sixain

export const useSdcStore = create<SdcStore>(() => ({
  remainingObservation: OBSERVATION,
  games: [],
}));

const getConfig = () => useMethodConfigStore.getState().getMethodConfig("sdc");

export const getSdcBets = ({ sixain, coup }: SdcGame): Bet[] => {
  const amount = round(getConfig().betUnit * SDC_PROGRESSION[coup - 1]);
  return [
    { type: "sixain", value: sixain, amount },
    { type: "dozen", value: Math.ceil(sixain / 2), amount },
    { type: "column", value: COLUMNS[sixain - 1], amount },
  ];
};

// Résultat du tour pour un sixain ; null = bénéfice, le jeu s'arrête dessus
const settle = (game: SdcGame, number: number): SdcGame | null => {
  const bets = getSdcBets(game);
  const stake = round(bets.reduce((sum, bet) => sum + bet.amount, 0));
  const winnings = round(getWinnings(bets, number));
  const balance = round(game.balance + winnings - stake);

  if (balance > 0) return null;
  let { coup } = game;
  if (winnings < stake) coup = Math.min(coup + 1, SDC_PROGRESSION.length);
  else if (winnings > stake && balance < 0) coup = Math.max(coup - 1, 1);
  return { ...game, coup, balance };
};

// Complète avec les sixains absents des 10 derniers numéros
const fill = (games: SdcGame[]): SdcStore => {
  const { history } = useCommonMethodsStore.getState();
  const remainingObservation = Math.max(0, OBSERVATION - history.length);
  if (remainingObservation > 0) return { remainingObservation, games };

  const recent = history
    .slice(-OBSERVATION)
    .map((spin) => getSixain(spin.number));
  const absent = [1, 2, 3, 4, 5, 6].filter(
    (s) => !recent.includes(s) && !games.some((game) => game.sixain === s)
  );
  const free = Math.max(0, getConfig().maxSixains - games.length);
  return {
    remainingObservation,
    games: [
      ...games,
      ...absent
        .slice(0, free)
        .map((sixain) => ({ sixain, coup: 1, balance: 0 })),
    ],
  };
};

export const sdcEngine: MethodEngine = {
  getTarget: () => getMinGain("sdc"),
  // Plusieurs sixains peuvent partager une douzaine ou une colonne
  getMaxBets: () => {
    const { maxSixains } = getConfig();
    return maxSixains + 2 * Math.min(maxSixains, 3);
  },
  start: () => useSdcStore.setState(fill([])),
  observe: () => useSdcStore.setState(fill(useSdcStore.getState().games)),
  getBets: () => useSdcStore.getState().games.flatMap(getSdcBets),
  next: (number) =>
    useSdcStore.setState(
      fill(
        useSdcStore.getState().games.flatMap((game) => settle(game, number) ?? [])
      )
    ),
};
