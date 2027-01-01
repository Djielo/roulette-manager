import { create } from "zustand";
import { Bet, MethodEngine } from "../methods/types";
import { round } from "../utils/rouletteUtils";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { getMinGain, useMethodConfigStore } from "./useMethodConfigStore";

// On joue les fétiches du numéro qui suit le dernier sorti (13 après le 12)
interface SuiveuseStore {
  last: number | null; // Dernier numéro sorti
  lostTours: number; // Tours perdus depuis le dernier gain
  balance: number; // Gains moins mises de la partie, en pièces
}

// Fétiches de chaque numéro, de 0 à 36 ; certains n'en ont pas
const FETICHES: number[][] = [
  [0, 2, 3, 5, 8, 10, 11, 14, 22, 25, 26, 30, 31, 32, 33, 35, 36], // 0
  [1, 4, 7, 33, 34],
  [0, 2, 5, 8, 10, 11, 14, 22, 25, 26, 30, 31, 32, 35],
  [0, 3, 33, 36],
  [1, 4, 7, 20, 24, 28, 32, 33, 34, 35],
  [0, 2, 5, 8, 11, 14], // 5
  [],
  [1, 4, 7, 33, 34],
  [0, 2, 5, 8, 11, 14, 30, 31, 32],
  [],
  [0, 2, 10, 22, 32, 35], // 10
  [0, 2, 5, 8, 11, 14, 22, 33],
  [],
  [13, 16, 17, 18],
  [0, 2, 5, 8, 11, 14],
  [], // 15
  [13, 16, 17, 18, 22, 23, 28, 32, 35],
  [13, 16, 17, 18],
  [13, 16, 17, 18],
  [],
  [4, 20, 24, 28, 32, 35], // 20
  [],
  [0, 2, 10, 11, 16, 22, 23, 28, 32, 33, 35],
  [16, 22, 23, 28, 32, 35],
  [4, 20, 24, 28, 32, 35],
  [0, 2, 25], // 25
  [0, 2, 26, 32],
  [27, 29, 36],
  [4, 16, 20, 22, 23, 24, 28, 32, 35],
  [27, 29, 36],
  [0, 2, 8, 30, 31, 32], // 30
  [0, 2, 8, 30, 31, 32],
  [0, 2, 4, 8, 10, 16, 20, 22, 23, 24, 26, 28, 30, 31, 32, 35],
  [0, 1, 3, 4, 7, 11, 22, 33, 34, 36],
  [1, 4, 7, 33, 34],
  [0, 2, 4, 10, 16, 20, 22, 23, 24, 28, 32, 35], // 35
  [0, 3, 27, 29, 33, 36],
];

const DEFAULT_STATE: SuiveuseStore = {
  last: null,
  lostTours: 0,
  balance: 0,
};

export const useSuiveuseStore = create<SuiveuseStore>(() => DEFAULT_STATE);

const getConfig = () =>
  useMethodConfigStore.getState().getMethodConfig("suiveuse");

export const getFollower = (number: number) => (number === 36 ? 0 : number + 1);

export const getFetiches = (last: number | null): number[] =>
  last === null ? [] : FETICHES[getFollower(last)];

// Pièces par numéro : une de plus par tour perdu, ou juste assez pour que le
// prochain gain rembourse la partie et laisse le gain minimum voulu
export const getPieces = (): number => {
  const { last, lostTours, balance } = useSuiveuseStore.getState();
  const { isGainBased, minGain } = getConfig();
  if (!isGainBased) return 1 + lostTours;
  return Math.ceil((minGain - balance) / (36 - getFetiches(last).length));
};

const getLast = () =>
  useCommonMethodsStore.getState().history.slice(-1)[0]?.number ?? null;

const getBets = (): Bet[] => {
  const amount = round(getConfig().betUnit * getPieces());
  return getFetiches(useSuiveuseStore.getState().last).map((value) => ({
    type: "number",
    value,
    amount,
  }));
};

export const suiveuseEngine: MethodEngine = {
  isEuropeanOnly: true,
  getTarget: () => getMinGain("suiveuse"),
  getMaxBets: () => Math.max(...FETICHES.map((numbers) => numbers.length)),
  start: () =>
    useSuiveuseStore.setState({ ...DEFAULT_STATE, last: getLast() }),
  // Numéro noté sans avoir misé : ni gagné ni perdu
  observe: () => useSuiveuseStore.setState({ last: getLast() }),
  getBets,
  next: (number) => {
    const { last, lostTours, balance } = useSuiveuseStore.getState();
    const played = getFetiches(last);
    const isWon = played.includes(number);
    const pieces = getPieces();
    useSuiveuseStore.setState({
      last: number,
      // Un tour sans mise n'est pas un tour perdu
      lostTours: isWon ? 0 : lostTours + (played.length > 0 ? 1 : 0),
      balance: balance + pieces * ((isWon ? 36 : 0) - played.length),
    });
  },
};
