import {
  getCheval,
  getColumn,
  getDozen,
  getSixain,
  isRed,
} from "../utils/rouletteUtils";
import { Bet } from "./types";

// Montant rendu pour 1€ gagnant, mise comprise
const PAYOUTS: Record<Bet["type"], number> = {
  number: 36,
  cheval: 18,
  carre: 9,
  sixain: 6,
  dozen: 3,
  column: 3,
  simple: 2,
};

export const isWinning = ({ type, value }: Bet, number: number): boolean => {
  if (type === "simple") {
    return value === "ROUGE" ? isRed(number) : number % 2 === 1;
  }
  if (type === "number") return value === number;
  if (type === "cheval") return value === getCheval(number);
  if (type === "carre") {
    return [value, value + 1, value + 3, value + 4].includes(number);
  }
  if (type === "sixain") return value === getSixain(number);
  if (type === "dozen") return value === getDozen(number);
  return value === getColumn(number);
};

// Total rendu par les mises après la sortie d'un numéro
export const getWinnings = (bets: Bet[], number: number): number =>
  bets
    .filter((bet) => isWinning(bet, number))
    .reduce((sum, bet) => sum + bet.amount * PAYOUTS[bet.type], 0);
