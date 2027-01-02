import { isWinning } from "../methods/bets";
import { CLAPTON_GRIDS, ONEBOT_GRIDS } from "../methods/grids";
import { Bet } from "../methods/types";
import { createSignalMethod } from "./createSignalMethod";
import { useMethodConfigStore } from "./useMethodConfigStore";

// Clapton : trois jeux, des carrés, des chevaux et des numéros pleins.
const CARRES: Bet[] = [1, 2, 7, 8, 13, 14, 19, 20, 25, 26, 31, 32].map(
  (value) => ({ type: "carre", value, amount: 1 })
);
const CARRES_LEFT = 2;

const CHEVAUX: Bet[] = [
  { type: "cheval", value: 10, amount: 1 },
  { type: "chevalRangee", value: 11, amount: 1 },
  { type: "chevalRangee", value: 20, amount: 1 },
  { type: "chevalRangee", value: 22, amount: 1 },
  { type: "cheval", value: 30, amount: 1 },
  { type: "chevalRangee", value: 31, amount: 1 },
];
const MIN_GAP = 8;
const MAX_GAP = 10;
const MAX_SINGLES = 5;

const MAX_FOUND = 4; // Numéros trouvés d'un coup ; au-delà, on ne les joue pas
const MAX_NUMBERS = 14; // Numéros pleins joués en même temps

const getPlayed = () =>
  useMethodConfigStore.getState().getMethodConfig("clapton").claptonGames;

// On barre les carrés sortis ; on joue les deux derniers. Ensuite tout repart à
// vide et le numéro suivant ne compte pas.
const getCarres = (numbers: number[]): Bet[] => {
  let left = CARRES;
  let isOver = false;
  numbers.forEach((number) => {
    left = isOver ? CARRES : left.filter((bet) => !isWinning(bet, number));
    isOver = !isOver && (left.length === CARRES_LEFT || left.length === 0);
  });
  return left.length <= CARRES_LEFT ? left : [];
};

// Les 6 chevaux se jouent quand aucun n'est sorti depuis 8 à 10 tours, ou le
// tour qui suit une sortie, après plus de 5 sorties sans deux d'affilée
const getChevaux = (numbers: number[]): Bet[] => {
  const hits = numbers.map((number) =>
    CHEVAUX.some((bet) => isWinning(bet, number))
  );
  const gap = hits.length - 1 - hits.lastIndexOf(true);
  const singles = hits.reduce(
    (count, isHit, i) => (isHit ? (hits[i - 1] ? 0 : count + 1) : count),
    0
  );
  const isPlayed =
    gap === 0
      ? hits.length > 0 && singles > MAX_SINGLES
      : gap >= MIN_GAP && gap <= MAX_GAP;
  return isPlayed ? CHEVAUX : [];
};

// Chaque numéro sorti est barré. Le dernier d'une ligne ou d'une colonne se joue
// jusqu'à ce qu'il sorte ; les grilles repartent alors à vide, et le numéro
// suivant ne compte pas. Les deux dernières grilles avancent à part.
const getNumbers = (numbers: number[], from: number): Bet[] => {
  const sets = [ONEBOT_GRIDS, CLAPTON_GRIDS].map((grids) => ({
    lines: grids.flat(),
    barred: new Set<number>(),
    isOver: false,
  }));
  let played: number[] = [];
  numbers.forEach((number, i) => {
    const found = new Set<number>();
    sets.forEach((set) => {
      if (set.isOver) {
        set.barred.clear();
        set.isOver = false;
        return;
      }
      set.barred.add(number);
      set.lines.forEach((line) => {
        const left = line.filter((n) => !set.barred.has(n));
        if (left.length === 1) found.add(left[0]);
        if (left.length === 0) set.isOver = true;
      });
    });
    played = played.filter((n) => n !== number);
    // Une partie ne reprend que ce qui est trouvé au dernier numéro sorti
    if (found.size <= MAX_FOUND && i >= from - 1) {
      played = [...new Set([...played, ...found])];
    }
  });
  return played
    .slice(0, MAX_NUMBERS)
    .map((value) => ({ type: "number", value, amount: 1 }));
};

export const clapton = createSignalMethod({
  id: "clapton",
  waiting: "On attend un signal sur les carrés, les chevaux ou les numéros",
  getMaxBets: () =>
    (getPlayed() === "numbers" ? 0 : CARRES_LEFT + CHEVAUX.length) +
    (getPlayed() === "places" ? 0 : MAX_NUMBERS),
  getGames: (numbers, from) => [
    {
      label: "Les derniers carrés pas encore sortis",
      bets: getPlayed() === "numbers" ? [] : getCarres(numbers),
    },
    {
      label: "Les 6 chevaux",
      bets: getPlayed() === "numbers" ? [] : getChevaux(numbers),
    },
    {
      label: "Numéros pleins, jusqu'à leur sortie",
      bets: getPlayed() === "places" ? [] : getNumbers(numbers, from),
    },
  ],
});
