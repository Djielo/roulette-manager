import { create } from "zustand";
import { Bet, MethodEngine } from "../methods/types";
import { getDozen, getSixain, round } from "../utils/rouletteUtils";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodConfigStore } from "./useMethodConfigStore";

interface BoosterStore {
  step: number; // 1 : douzaines, 2 : avec les sixains, 3 : avec les carrés
  dozens: number[];
  sixains: number[];
  carres: number[]; // Désignés par leur plus petit numéro
}

export const LAST_STEP = 3;
// Par emplacement, en nombre de mises de base
export const BOOSTER_PIECES = { dozen: 8, sixain: 2, carre: 1 };
const TARGET = 30; // Fin de la partie, en nombre de mises de base

const DEFAULT_STATE: BoosterStore = {
  step: 1,
  dozens: [],
  sixains: [],
  carres: [],
};

export const useBoosterStore = create<BoosterStore>(() => DEFAULT_STATE);

const getUnit = () =>
  useMethodConfigStore.getState().getMethodConfig("booster").betUnit;

export const getCarreNumbers = (first: number) => [
  first,
  first + 1,
  first + 3,
  first + 4,
];

// Du plus anciennement sorti au plus récent. Ce qui n'est jamais sorti passe en
// premier, et les égalités sont tirées au hasard.
const sortByOldest = (
  values: number[],
  contains: (value: number, number: number) => boolean
): number[] => {
  const { history } = useCommonMethodsStore.getState();
  return values
    .map((value) => ({
      value,
      last: history.map((s) => contains(value, s.number)).lastIndexOf(true),
      draw: Math.random(),
    }))
    .sort((a, b) => a.last - b.last || a.draw - b.draw)
    .map(({ value }) => value);
};

const chooseDozens = () =>
  sortByOldest([1, 2, 3], (dozen, n) => getDozen(n) === dozen).slice(0, 2);

// Un sixain dans chaque douzaine jouée
const chooseSixains = (dozens: number[]) =>
  dozens.map(
    (dozen) =>
      sortByOldest(
        [dozen * 2 - 1, dozen * 2],
        (sixain, n) => getSixain(n) === sixain
      )[0]
  );

// Quatre carrés par douzaine, deux dans chaque moitié : ceux du milieu (4-5-7-8
// et 5-6-8-9) ne se jouent pas
const sortCarres = (dozen: number) => {
  const first = (dozen - 1) * 12 + 1;
  return sortByOldest([first, first + 1, first + 6, first + 7], (carre, n) =>
    getCarreNumbers(carre).includes(n)
  );
};

// Un carré dans chaque douzaine jouée, deux dans la douzaine libre
const chooseCarres = (dozens: number[]) => {
  const free = [1, 2, 3].filter((dozen) => !dozens.includes(dozen))[0];
  const [oldest, ...others] = sortCarres(free);
  // L'autre est dans l'autre moitié, donc ils ne se chevauchent jamais
  const second = others.filter(
    (carre) => getSixain(carre) !== getSixain(oldest)
  )[0];
  return [...dozens.map((dozen) => sortCarres(dozen)[0]), oldest, second];
};

const start = () =>
  useBoosterStore.setState({ ...DEFAULT_STATE, dozens: chooseDozens() });

export const boosterEngine: MethodEngine = {
  start,
  getMaxBets: () => 8,
  getTarget: () => round(TARGET * getUnit()),
  // En semi-automatique, on attend que deux douzaines différentes soient sorties
  isReady: () => {
    const { history } = useCommonMethodsStore.getState();
    const dozens = history.map((s) => getDozen(s.number)).filter(Boolean);
    return new Set(dozens).size >= 2;
  },
  // Aux étapes 2 et 3, les mises restent en place
  observe: () => {
    if (useBoosterStore.getState().step === 1) start();
  },
  getBets: () => {
    const { dozens, sixains, carres } = useBoosterStore.getState();
    const toBets = (type: keyof typeof BOOSTER_PIECES, values: number[]): Bet[] =>
      values.map((value) => ({
        type,
        value,
        amount: round(getUnit() * BOOSTER_PIECES[type]),
      }));
    return [
      ...toBets("dozen", dozens),
      ...toBets("sixain", sixains),
      ...toBets("carre", carres),
    ];
  },
  next: (number) => {
    const { step, dozens } = useBoosterStore.getState();
    const dozen = getDozen(number);
    const isWon = dozen !== null && dozens.includes(dozen);

    if (isWon) {
      // Gagné : une étape de plus ; à la dernière, tout reste en place
      if (step === 1) {
        useBoosterStore.setState({ step: 2, sixains: chooseSixains(dozens) });
      } else if (step === 2) {
        useBoosterStore.setState({ step: 3, carres: chooseCarres(dozens) });
      }
    } else if (step === 3) useBoosterStore.setState({ step: 2, carres: [] });
    else if (step === 2) useBoosterStore.setState({ step: 1, sixains: [] });
    else start();
  },
};
