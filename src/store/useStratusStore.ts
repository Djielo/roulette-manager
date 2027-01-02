import { Bet } from "../methods/types";
import { createSignalMethod } from "./createSignalMethod";

// Chevaux-Stratus : quand aucun des 16 numéros n'est sorti depuis 2 tours, on
// joue leurs 8 chevaux pendant 4 tours, ou jusqu'à ce que l'un d'eux sorte.
const GAP = 2;
const STAKES = [1, 1, 2, 4]; // Pièces par cheval, tour après tour
const CHEVAUX: Omit<Bet & { value: number }, "amount">[] = [
  { type: "chevalRangee", value: 0 },
  { type: "cheval", value: 7 },
  { type: "chevalRangee", value: 13 },
  { type: "chevalRangee", value: 20 },
  { type: "cheval", value: 19 },
  { type: "cheval", value: 26 },
  { type: "cheval", value: 30 },
  { type: "chevalRangee", value: 34 },
];
const NUMBERS = [0, 2, 7, 10, 13, 14, 19, 20, 21, 22, 26, 29, 30, 33, 34, 35];

// Tours sans les 16 numéros ; repart à 0 après les 4 tours joués
const getGap = (numbers: number[]): number =>
  numbers.reduce(
    (gap, number) =>
      NUMBERS.includes(number) || gap === GAP + STAKES.length - 1 ? 0 : gap + 1,
    0
  );

export const stratus = createSignalMethod({
  id: "stratus",
  waiting: "On attend 2 tours de suite sans aucun des 16 numéros",
  getMaxBets: () => CHEVAUX.length,
  getGames: (numbers) => {
    const tour = getGap(numbers) - GAP;
    return [
      {
        label: `Les 8 chevaux, tour ${tour + 1}/${STAKES.length}`,
        bets:
          tour < 0
            ? []
            : CHEVAUX.map((cheval) => ({ ...cheval, amount: STAKES[tour] })),
      },
    ];
  },
});
