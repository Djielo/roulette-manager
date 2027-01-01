/**
 * Convertit un numéro de roulette en sa représentation d'affichage
 * @param number Le numéro de roulette (0-37)
 * @returns La représentation d'affichage du numéro (0-36 ou "00" pour 37)
 */
export const formatRouletteNumber = (number: number): string | number => {
  return number === 37 ? "00" : number;
};

const RED_NUMBERS = [
  1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
];

export const isRed = (number: number): boolean => RED_NUMBERS.includes(number);

// Durée affichée en min:s, ou h:min:s au-delà d'une heure
export const formatDuration = (seconds: number): string => {
  const two = (value: number) => String(value).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const end = two(seconds % 60);
  return hours ? `${hours}:${two(minutes)}:${end}` : `${minutes}:${end}`;
};

// Arrondi au centime
export const round = (value: number): number => Number(value.toFixed(2));

// Affichage des nombres, le même partout : virgule, et espace avant l'unité
const SPACE = "\u202f"; // Espace fine qui ne coupe pas la ligne
export const formatNumber = (value: number): string =>
  String(round(value)).replace(".", ",");
export const formatPercent = (value: number): string =>
  `${formatNumber(value)}${SPACE}%`;
// signed : ajoute un « + » devant les montants positifs
export const formatEuros = (value: number, signed = false): string => {
  const sign = round(value) < 0 ? "-" : signed ? "+" : "";
  const amount = Math.abs(round(value)).toFixed(2).replace(".", ",");
  return `${sign}${amount}${SPACE}€`;
};
// Gain ou perte, avec son pourcentage arrondi au dixième
export const formatEvolution = (amount: number, percentage: number): string =>
  `${formatEuros(amount, true)} (${formatPercent(
    Number(percentage.toFixed(1))
  )})`;

// Sixain (1 à 6), douzaine et colonne (1 à 3) ; null pour 0 et 00
const isZero = (number: number) => number === 0 || number === 37;
export const getSixain = (number: number) =>
  isZero(number) ? null : Math.ceil(number / 6);
export const getDozen = (number: number) =>
  isZero(number) ? null : Math.ceil(number / 12);
// Les 18 chevaux du tapis (1-4, 2-5, 3-6, 7-10...), par leur plus petit numéro
export const getCheval = (number: number) =>
  isZero(number) ? null : number - (Math.floor((number - 1) / 3) % 2) * 3;
export const getColumn = (number: number) =>
  isZero(number) ? null : ((number - 1) % 3) + 1;
