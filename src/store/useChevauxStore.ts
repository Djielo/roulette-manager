import { create } from "zustand";
import { getWinnings } from "../methods/bets";
import { MULTIPLIERS } from "../methods/progressions";
import { Bet, MethodEngine } from "../methods/types";
import { getCheval, round } from "../utils/rouletteUtils";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodConfigStore } from "./useMethodConfigStore";

// Chaque numéro sorti ajoute son cheval, jusqu'à ce que l'un d'eux se répète
interface ChevauxStore {
  chevaux: number[]; // Chevaux misés, désignés par leur plus petit numéro
  level: number; // Palier de mise, un de plus après 5 chevaux sans gagner
  balance: number; // Gains moins mises depuis le début de la partie
}

export const MAX_CHEVAUX = 5;
export const MAX_LEVEL = 5;
const MAX_LOSS = 200; // Fin de la partie, en nombre de mises de base

const DEFAULT_STATE: ChevauxStore = { chevaux: [], level: 1, balance: 0 };

export const useChevauxStore = create<ChevauxStore>(() => DEFAULT_STATE);

const getConfig = () =>
  useMethodConfigStore.getState().getMethodConfig("chevaux");

export const getChevalBet = (level: number): number => {
  const { betUnit, risk, martingale } = getConfig();
  return round(betUnit * MULTIPLIERS[risk][martingale][level - 1]);
};

const getBets = (): Bet[] => {
  const { chevaux, level } = useChevauxStore.getState();
  return chevaux.map((value) => ({
    type: "cheval",
    value,
    amount: getChevalBet(level),
  }));
};

// Cheval d'un numéro, aucun pour 0 et 00
const toChevaux = (number: number | undefined): number[] => {
  const cheval = number === undefined ? null : getCheval(number);
  return cheval === null ? [] : [cheval];
};

const getLastChevaux = () =>
  toChevaux(useCommonMethodsStore.getState().history.slice(-1)[0]?.number);

export const chevauxEngine: MethodEngine = {
  getMaxBets: () => MAX_CHEVAUX,
  start: () =>
    useChevauxStore.setState({ ...DEFAULT_STATE, chevaux: getLastChevaux() }),
  // Une série déjà perdante garde ses chevaux
  observe: () => {
    const { chevaux, balance } = useChevauxStore.getState();
    if (balance === 0 || chevaux.length === 0) {
      useChevauxStore.setState({ chevaux: getLastChevaux() });
    }
  },
  getBets,
  next: (number) => {
    const { chevaux, level, balance: previous } = useChevauxStore.getState();
    const bets = getBets();
    const stake = bets.reduce((sum, bet) => sum + bet.amount, 0);
    const winnings = getWinnings(bets, number);
    const balance = round(previous + winnings - stake);
    const drawn = toChevaux(number);

    if (winnings > 0) {
      // Répétition : on repart avec ce seul cheval
      const isDescending = getConfig().martingale === "dalembert";
      useChevauxStore.setState({
        chevaux: drawn,
        level: isDescending ? Math.max(1, level - 1) : level,
        balance,
      });
    } else if (chevaux.length === MAX_CHEVAUX) {
      useChevauxStore.setState({
        chevaux: drawn,
        level: Math.min(MAX_LEVEL, level + 1),
        balance,
      });
    } else {
      useChevauxStore.setState({ chevaux: [...chevaux, ...drawn], balance });
    }
  },
  isFinished: () =>
    useChevauxStore.getState().balance <= -MAX_LOSS * getConfig().betUnit,
};
