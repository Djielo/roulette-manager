import { Bet } from "../methods/types";
import { createSignalMethod } from "./createSignalMethod";
import { useMethodConfigStore } from "./useMethodConfigStore";

// Neuveine Doublons : deux jeux, ensemble ou séparés.
const MAX_DOUBLES = 8;
const MAX_TRANSVERSALES = 3;
const HITS = 9; // Sorties d'une transversale avant de la jouer

const getGames = () =>
  useMethodConfigStore.getState().getMethodConfig("neuveine").neuveineGames;

// Un numéro sort deux fois de suite : on joue tous ceux qui l'ont déjà fait
// dans la session, jusqu'à ce que l'un d'eux sorte
const getDoubles = (numbers: number[]): Bet[] => {
  const doubles = new Set<number>();
  let isPlaying = false;
  numbers.forEach((number, i) => {
    if (isPlaying && doubles.has(number)) {
      isPlaying = false;
    } else if (i > 0 && numbers[i - 1] === number) {
      doubles.add(number);
      isPlaying = true;
    }
  });
  return isPlaying
    ? [...doubles]
        .sort((a, b) => a - b)
        .slice(0, MAX_DOUBLES)
        .map((value) => ({ type: "number", value, amount: 1 }))
    : [];
};

// Une transversale sortie 9 fois se joue jusqu'à sa prochaine sortie. Quand
// quatre attendent en même temps, elles repartent toutes à 0.
const getTransversales = (numbers: number[]): Bet[] => {
  const ready = (hits: number[]) => hits.filter((hit) => hit === HITS).length;
  const hits = numbers.reduce<number[]>((previous, number) => {
    const drawn = number === 0 ? -1 : Math.floor((number - 1) / 3);
    const isFull = ready(previous) > MAX_TRANSVERSALES;
    return previous.map((hit, i) => {
      if (hit === HITS) return isFull || i === drawn ? 0 : hit;
      return i === drawn ? hit + 1 : hit;
    });
  }, Array(12).fill(0));
  return ready(hits) > MAX_TRANSVERSALES
    ? []
    : hits.flatMap((hit, i): Bet[] =>
        hit === HITS
          ? [{ type: "transversale", value: i * 3 + 1, amount: 1 }]
          : []
      );
};

export const neuveine = createSignalMethod({
  id: "neuveine",
  waiting: "On attend un numéro sorti 2 fois de suite, ou une transversale sortie 9 fois",
  getMaxBets: () =>
    (getGames() === "transversales" ? 0 : MAX_DOUBLES) +
    (getGames() === "doubles" ? 0 : MAX_TRANSVERSALES),
  getGames: (numbers) => [
    {
      label: "Numéros déjà sortis 2 fois de suite",
      bets: getGames() === "transversales" ? [] : getDoubles(numbers),
    },
    {
      label: "Transversales sorties 9 fois",
      bets: getGames() === "doubles" ? [] : getTransversales(numbers),
    },
  ],
});
