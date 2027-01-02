import {
  getColumn,
  getDozen,
  getSixain,
  isRed,
} from "../utils/rouletteUtils";
import { Bet } from "./types";

// Montant rendu pour 1€ gagnant, mise comprise
export const PAYOUTS: Record<Bet["type"], number> = {
  number: 36,
  cheval: 18,
  chevalRangee: 18,
  transversale: 12,
  carre: 9,
  sixain: 6,
  dozen: 3,
  column: 3,
  simple: 2,
};

// Cheval d'une même rangée, par son plus petit numéro
const getRowPair = (value: number) => (value === 0 ? [0, 2] : [value, value + 1]);

export const isWinning = ({ type, value }: Bet, number: number): boolean => {
  if (type === "simple") {
    return value === "ROUGE" ? isRed(number) : number % 2 === 1;
  }
  if (type === "number") return value === number;
  if (type === "cheval") return [value, value + 3].includes(number);
  if (type === "chevalRangee") return getRowPair(value).includes(number);
  if (type === "transversale") {
    return [value, value + 1, value + 2].includes(number);
  }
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

// Gains moins mises d'un tour
export const getNet = (bets: Bet[], number: number): number =>
  bets.reduce((sum, bet) => sum - bet.amount, getWinnings(bets, number));

// Numéros d'une mise, pour l'affichage
export const getBetName = ({ type, value }: Bet): string => {
  if (type === "number") return `n°${value}`;
  if (type === "cheval") return `${value}-${value + 3}`;
  if (type === "chevalRangee") return getRowPair(value).join("-");
  if (type === "transversale") return `${value} à ${value + 2}`;
  if (type === "carre") {
    return [value, value + 1, value + 3, value + 4].join("-");
  }
  return `${type} ${value}`;
};
