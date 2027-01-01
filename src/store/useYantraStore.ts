import { create } from "zustand";
import { Bet, MethodEngine } from "../methods/types";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodConfigStore } from "./useMethodConfigStore";

// Chaque numéro sorti en barre d'autres dans la grille. Le dernier numéro
// restant d'une ligne ou d'une colonne se joue.
interface Scan {
  barred: number[];
  skipNext: boolean; // Grille vierge : le numéro suivant ne compte pas
}

interface YantraStore extends Scan {
  playing: number[]; // Numéros à jouer
  tours: number; // Tours joués à la suite
  balance: number; // Résultat des pleins, en pièces : il décide de la fin
  lastEnd: number | null; // Heure du numéro qui a terminé la dernière partie
}

// Numéros dans l'ordre des lignes, 6 par ligne
const GRIDS: Record<number, number[][]> = {
  1: [
    [6, 32, 3, 34, 35, 1],
    [7, 11, 27, 28, 8, 30],
    [19, 14, 16, 15, 23, 24],
    [18, 20, 22, 21, 17, 13],
    [25, 29, 10, 9, 26, 12],
    [36, 5, 33, 4, 2, 31],
  ],
  2: [
    [28, 4, 3, 31, 35, 10],
    [36, 18, 21, 24, 11, 1],
    [7, 23, 12, 17, 22, 30],
    [8, 13, 26, 19, 16, 29],
    [5, 20, 15, 14, 25, 32],
    [27, 33, 34, 6, 2, 9],
  ],
  3: [
    [1, 35, 3, 34, 32, 6],
    [30, 8, 28, 27, 11, 7],
    [13, 23, 22, 21, 14, 18],
    [24, 17, 16, 15, 20, 19],
    [12, 26, 9, 10, 29, 25],
    [31, 2, 33, 4, 5, 36],
  ],
};

// Roue européenne : la seule table de la méthode
const WHEEL = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24,
  16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
];

const NEW_SCAN: Scan = { barred: [], skipNext: false };
const NEW_GAME = { playing: [], tours: 0, balance: 0 };

export const useYantraStore = create<YantraStore>(() => ({
  ...NEW_SCAN,
  ...NEW_GAME,
  lastEnd: null,
}));

const getConfig = () =>
  useMethodConfigStore.getState().getMethodConfig("yantra");

export const getYantraGrid = () => GRIDS[getConfig().yantraGrid];

// Le numéro, ses deux voisins sur la roue, et leurs compléments à 37
const getBarred = (number: number): number[] => {
  const index = WHEEL.indexOf(number);
  return [index - 1, index, index + 1]
    .map((i) => WHEEL[(i + WHEEL.length) % WHEEL.length])
    .flatMap((n) => [n, 37 - n]);
};

// Un numéro sort : la grille avance, et donne les numéros trouvés
const scan = (state: Scan, number: number): Scan & { found: number[] } => {
  if (state.skipNext) return { ...NEW_SCAN, found: [] };
  const barred = [...new Set([...state.barred, ...getBarred(number)])];
  const rows = getYantraGrid();
  const columns = rows.map((_, i) => rows.map((row) => row[i]));
  const found = [...rows, ...columns]
    .map((line) => line.filter((n) => !barred.includes(n)))
    .filter((left) => left.length === 1)
    .flat();
  return found.length > 0
    ? { barred: [], skipNext: true, found: [...new Set(found)] }
    : { barred, skipNext: false, found };
};

// Relit les numéros sortis depuis la fin de la dernière partie. Seuls ceux
// trouvés au dernier tirage se jouent.
const start = () => {
  const { lastEnd } = useYantraStore.getState();
  const { history } = useCommonMethodsStore.getState();
  const end = history.map((s) => s.timestamp).lastIndexOf(lastEnd ?? -1);
  const result = history
    .slice(end + 1)
    .reduce((state, s) => scan(state, s.number), {
      ...NEW_SCAN,
      skipNext: end !== -1,
      found: [] as number[],
    });
  const { found, ...state } = result;
  useYantraStore.setState({ ...state, ...NEW_GAME, playing: found });
};

// Plus petit numéro du carré joué avec un numéro
export const getYantraCarre = (number: number): number => {
  const first = number % 3 === 0 ? number - 1 : number;
  return first > 33 ? first - 3 : first;
};

const getBets = (): Bet[] => {
  const { betUnit, yantraBets } = getConfig();
  const { playing } = useYantraStore.getState();
  const toBet = (type: "number" | "carre", value: number): Bet => ({
    type,
    value,
    amount: betUnit,
  });
  return [
    ...(yantraBets === "carres" ? [] : playing.map((n) => toBet("number", n))),
    ...(yantraBets === "pleins"
      ? []
      : playing.map((n) => toBet("carre", getYantraCarre(n)))),
  ];
};

// Comme dans le fichier d'origine, les carrés s'arrêtent en même temps que les
// pleins, même quand seuls les carrés sont misés
const isFinished = (): boolean => {
  const { balance, tours } = useYantraStore.getState();
  return balance > 0 || tours >= getConfig().yantraTours;
};

export const yantraEngine: MethodEngine = {
  isEuropeanOnly: true,
  getMaxBets: () => (getConfig().yantraBets === "both" ? 24 : 12),
  start,
  getTarget: () => Infinity, // La fin est toujours décidée par isFinished
  isFinished,
  // Pendant une partie, les numéros joués restent en place
  observe: () => {
    const { playing, balance } = useYantraStore.getState();
    if (playing.length === 0 && balance === 0) start();
  },
  getBets,
  next: (number) => {
    const { playing, tours, ...state } = useYantraStore.getState();
    const winnings = playing.includes(number) ? 36 : 0;
    const { found, ...grid } = scan(state, number);
    useYantraStore.setState({
      ...grid,
      // Un numéro joué qui sort est retiré des mises
      playing: [...new Set([...playing, ...found])].filter((n) => n !== number),
      tours: playing.length > 0 ? tours + 1 : 0,
      balance: state.balance + winnings - playing.length,
    });
    if (isFinished()) {
      const { history } = useCommonMethodsStore.getState();
      useYantraStore.setState({ lastEnd: history.slice(-1)[0].timestamp });
    }
  },
};
