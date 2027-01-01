import { create } from "zustand";
import { getWinnings, isWinning } from "../methods/bets";
import { Bet, MethodEngine } from "../methods/types";
import { RiskLevel } from "../types/methodsTypes";
import { getNeighbors, round } from "../utils/rouletteUtils";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { getMinGain, useMethodConfigStore } from "./useMethodConfigStore";

// Deux jeux indépendants, ensemble ou séparés :
// - un numéro trouvé dans des grilles, joué avec ses 4 voisins ;
// - Rouge, Impair, douzaine 2 et colonne 2, misés à chaque tour.
interface Track {
  number: number;
  tours: number; // Tours déjà joués
  balance: number; // Gains moins mises, en pièces
}

interface OnebotStore {
  tracks: Track[]; // Numéros joués avec leurs voisins
  // L'autre jeu, dans l'ordre de PLACES, en pièces
  stakes: number[]; // Mises du fichier
  balance: number; // Résultat depuis le dernier retour à 1 pièce
  results: number[]; // Gains moins mises de chaque place dans la partie
  total: number; // Gains moins mises de la partie, tout compris
}

export const ONEBOT_TOURS = 7;
const NEIGHBORS = 2; // De chaque côté du numéro

// En combien de gains on veut atteindre le gain voulu, selon le risque. Un
// numéro rapporte bien plus que les autres places : il lui en faut moins.
const WINS: Record<RiskLevel, { numbers: number; places: number }> = {
  bas: { numbers: 3, places: 4 },
  moyen: { numbers: 2, places: 3 },
  haut: { numbers: 1, places: 2 },
};

const PLACES: Bet[] = [
  { type: "simple", value: "ROUGE", amount: 0 },
  { type: "simple", value: "IMPAIR", amount: 0 },
  { type: "dozen", value: 2, amount: 0 },
  { type: "column", value: 2, amount: 0 },
];

// Grilles dans leur ordre de priorité, une famille par ligne
const GRIDS = [
  [
    [32, 14, 19, 21, 36],
    [6, 13, 17, 33, 35],
    [9, 14, 18, 19, 30],
    [13, 6, 17, 20, 26],
    [14, 9, 18, 32, 36],
    [17, 6, 13, 24, 28],
  ],
  [
    [18, 9, 14, 21, 23],
    [19, 9, 21, 30, 32],
    [20, 13, 24, 26, 33],
    [21, 18, 19, 23, 32],
    [23, 18, 21, 30, 36],
    [24, 17, 20, 28, 33],
  ],
  [
    [26, 13, 20, 28, 35],
    [28, 17, 24, 26, 35],
    [30, 9, 19, 23, 36],
    [33, 6, 20, 24, 35],
    [35, 6, 26, 28, 33],
    [36, 14, 23, 30, 32],
  ],
  [
    [1, 3, 5, 16, 27],
    [2, 4, 10, 15, 29],
    [3, 1, 7, 12, 27],
    [4, 2, 8, 15, 22],
    [5, 1, 7, 16, 25],
    [7, 3, 5, 12, 25],
  ],
  [
    [8, 4, 10, 11, 22],
    [10, 2, 8, 11, 29],
    [11, 8, 10, 15, 31],
    [12, 3, 7, 16, 34],
    [15, 2, 4, 11, 31],
    [16, 1, 5, 12, 34],
  ],
  [
    [22, 4, 8, 29, 31],
    [25, 5, 7, 27, 34],
    [27, 1, 3, 25, 34],
    [29, 2, 10, 22, 31],
    [31, 11, 15, 22, 29],
    [34, 12, 16, 25, 27],
  ],
].map((rows) => [...rows, ...rows[0].map((_, i) => rows.map((row) => row[i]))]);

const NEW_STAKES = { stakes: PLACES.map(() => 1), balance: 0 };
const NEW_GAME = { ...NEW_STAKES, results: PLACES.map(() => 0), total: 0 };

export const useOnebotStore = create<OnebotStore>(() => ({
  tracks: [],
  ...NEW_GAME,
}));

const getConfig = () =>
  useMethodConfigStore.getState().getMethodConfig("onebot");

// Dernier numéro restant d'une ligne ou d'une colonne, dans la première grille
// qui en a un
const findLast = (barred: number[]): number | undefined =>
  GRIDS.map((lines) =>
    lines
      .map((line) => line.filter((n) => !barred.includes(n)))
      .filter((left) => left.length === 1)
      .flat()
  )
    .filter((found) => found.length > 0)
    .map((found) => Math.min(...found))[0];

// Numéro trouvé au dernier tirage. Chaque numéro sorti est barré ; après un
// numéro trouvé, les grilles repartent à vide et le tirage suivant ne compte pas.
const getFound = (): number | undefined => {
  let barred: number[] = [];
  let found: number | undefined;
  useCommonMethodsStore.getState().history.forEach(({ number }) => {
    barred = found === undefined ? [...barred, number] : [];
    found = findLast(barred);
  });
  return found;
};

// Ajoute le numéro trouvé, sauf s'il est déjà en jeu
const addFound = (tracks: Track[]): Track[] => {
  const found = getFound();
  return found === undefined || tracks.some(({ number }) => number === found)
    ? tracks
    : [...tracks, { number: found, tours: 0, balance: 0 }];
};

// Deux numéros peuvent se jouer en même temps, plus encore sans limite de tours
const getMaxNumbers = () => (getConfig().isOnebotToProfit ? 25 : 10);

// Gains moins mises d'un tour
const getNet = (bets: Bet[], drawn: number): number =>
  bets.reduce((sum, bet) => sum - bet.amount, getWinnings(bets, drawn));

// Pièces sur chaque numéro : de quoi combler ce qui manque à la partie
export const getNumberPieces = (): number => {
  const { isGainBased, minGain, risk } = getConfig();
  if (!isGainBased) return 1;
  const missing = minGain - useOnebotStore.getState().total;
  const gain = 36 - (NEIGHBORS * 2 + 1); // Pour 1 pièce par numéro
  return Math.max(1, Math.ceil(missing / gain / WINS[risk].numbers));
};

// Pièces sur une place : de quoi combler ses pertes et apporter sa part du gain
// voulu, sans dépasser ce qui manque à la partie
const getPlacePieces = (place: Bet, i: number): number => {
  const { isGainBased, minGain, risk } = getConfig();
  const { stakes, results, total } = useOnebotStore.getState();
  if (!isGainBased) return stakes[i];
  const missing = Math.min(
    minGain / PLACES.length - results[i],
    minGain - total
  );
  const gain = place.type === "simple" ? 1 : 2; // Pour 1 pièce
  return Math.max(1, Math.ceil(missing / gain / WINS[risk].places));
};

const getNumberBets = ({ number }: Track): Bet[] =>
  getNeighbors(number, NEIGHBORS).map((value) => ({
    type: "number",
    value,
    amount: getNumberPieces(),
  }));

const getPlaceBets = (): Bet[] =>
  PLACES.map((place, i) => ({ ...place, amount: getPlacePieces(place, i) }));

export const getPlayedNumbers = (): Track[] =>
  getConfig().onebotGames === "stakes" ? [] : useOnebotStore.getState().tracks;

export const getPlayedPlaces = (): Bet[] =>
  getConfig().onebotGames === "numbers" ? [] : getPlaceBets();

// Toutes les mises du tour, en pièces
const getPieces = (): Bet[] => [
  ...getPlayedNumbers().flatMap(getNumberBets),
  ...getPlayedPlaces(),
];

// Numéros joués après un tour : arrêt au bénéfice, ou au bout de 7 tours
const settleTracks = (tracks: Track[], drawn: number): Track[] =>
  tracks
    .map((track) => ({
      number: track.number,
      tours: track.tours + 1,
      balance: track.balance + getNet(getNumberBets(track), drawn),
    }))
    .filter(
      ({ tours, balance }) =>
        balance <= 0 && (getConfig().isOnebotToProfit || tours < ONEBOT_TOURS)
    );

// Mises du fichier : une pièce de plus sur ce qui gagne ; tout revient à 1 une
// fois les pertes remboursées
const settleStakes = (balance: number, drawn: number) => {
  const bets = getPlaceBets();
  const result = balance + getNet(bets, drawn);
  return result >= 0
    ? NEW_STAKES
    : {
        stakes: bets.map((bet) => bet.amount + (isWinning(bet, drawn) ? 1 : 0)),
        balance: result,
      };
};

export const onebotEngine: MethodEngine = {
  isEuropeanOnly: true,
  getMaxBets: () =>
    (getConfig().onebotGames === "stakes" ? 0 : getMaxNumbers()) +
    (getConfig().onebotGames === "numbers" ? 0 : PLACES.length),
  getTarget: () => getMinGain("onebot"),
  start: () => useOnebotStore.setState({ tracks: addFound([]), ...NEW_GAME }),
  // Numéro noté sans avoir misé : ce qui est en jeu ne change pas. Un numéro
  // trouvé mais pas encore joué est abandonné.
  observe: () =>
    useOnebotStore.setState(({ tracks }) => ({
      tracks: addFound(tracks.filter(({ tours }) => tours > 0)),
    })),
  getBets: () =>
    getPieces().map((bet) => ({
      ...bet,
      amount: round(getConfig().betUnit * bet.amount),
    })),
  next: (drawn) =>
    useOnebotStore.setState((state) => ({
      tracks: addFound(settleTracks(state.tracks, drawn)),
      ...settleStakes(state.balance, drawn),
      results: getPlaceBets().map(
        (bet, i) => state.results[i] + getNet([bet], drawn)
      ),
      total: state.total + getNet(getPieces(), drawn),
    })),
};
