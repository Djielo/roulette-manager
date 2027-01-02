import { isWinning } from "../methods/bets";
import { Bet } from "../methods/types";
import { createSignalMethod } from "./createSignalMethod";

// Mutual Systema : on compte les sorties de chaque groupe de 4 numéros sur les
// 12 derniers tours, et on joue les plus sortis : 2 carrés à égalité, et un
// groupe de 2 chevaux seul en tête.
const TOURS = 12;
const toBets = (type: "carre" | "cheval", values: number[]): Bet[] =>
  values.map((value) => ({ type, value, amount: 1 }));
const CARRES = [1, 8, 13, 20, 25, 32].map((value) => toBets("carre", [value]));
const CHEVAUX = [
  [3, 7],
  [15, 19],
  [27, 31],
].map((values) => toBets("cheval", values));

// Groupes les plus sortis, seulement s'ils sont exactement count à égalité
const getLeaders = (
  numbers: number[],
  groups: Bet[][],
  count: number
): Bet[] => {
  const last = numbers.slice(-TOURS);
  if (last.length < TOURS) return [];
  const scores = groups.map(
    (bets) =>
      last.filter((number) => bets.some((bet) => isWinning(bet, number))).length
  );
  const leaders = groups.filter((_, i) => scores[i] === Math.max(...scores));
  return leaders.length === count ? leaders.flat() : [];
};

export const mutual = createSignalMethod({
  id: "mutual",
  waiting: "On attend des groupes qui se détachent sur les 12 derniers tours",
  getMaxBets: () => 4,
  getGames: (numbers) => [
    {
      label: `Les plus sortis des ${TOURS} derniers tours`,
      bets: [
        ...getLeaders(numbers, CARRES, 2),
        ...getLeaders(numbers, CHEVAUX, 1),
      ],
    },
  ],
});
