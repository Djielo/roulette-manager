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
  best: number; // Plus haut bénéfice de la partie
}

export const MAX_CHEVAUX = 5;
// Fin de la partie, en nombre de mises de base
const TARGET = 20;
const MAX_LOSS = 200;

const DEFAULT_STATE: ChevauxStore = {
  chevaux: [],
  level: 1,
  balance: 0,
  best: 0,
};

export const useChevauxStore = create<ChevauxStore>(() => DEFAULT_STATE);

const getConfig = () =>
  useMethodConfigStore.getState().getMethodConfig("chevaux");

export const getChevalBet = (level: number): number => {
  const { betUnit, risk, martingale, videoProgression } = getConfig();
  const multipliers = MULTIPLIERS[risk][martingale];
  return round(
    betUnit *
      (videoProgression
        ? level
        : multipliers[Math.min(level, multipliers.length) - 1])
  );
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
    const { chevaux, level, best, ...state } = useChevauxStore.getState();
    const bets = getBets();
    const stake = bets.reduce((sum, bet) => sum + bet.amount, 0);
    const winnings = getWinnings(bets, number);
    const balance = round(state.balance + winnings - stake);
    const drawn = toChevaux(number);

    if (winnings > 0) {
      // Répétition : on repart avec ce seul cheval, et à la mise de base si la
      // partie dépasse son plus haut bénéfice
      useChevauxStore.setState({
        chevaux: drawn,
        level: balance > best ? 1 : level,
        balance,
        best: Math.max(best, balance),
      });
    } else if (chevaux.length === MAX_CHEVAUX) {
      useChevauxStore.setState({
        chevaux: drawn,
        level: level + 1,
        balance,
      });
    } else {
      useChevauxStore.setState({ chevaux: [...chevaux, ...drawn], balance });
    }
  },
  getTarget: () => round(TARGET * getConfig().betUnit),
  isFinished: () =>
    useChevauxStore.getState().balance <= -MAX_LOSS * getConfig().betUnit,
};
