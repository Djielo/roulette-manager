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
