import { create } from "zustand";
import { isWinning } from "../methods/bets";
import { Bet, MethodEngine } from "../methods/types";
import { getColumn, getDozen, round } from "../utils/rouletteUtils";
import { RobyGap } from "../types/methodsTypes";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodConfigStore } from "./useMethodConfigStore";

// Un numéro se joue en plein quand son absence atteint son écart habituel. S'il
// ne sort pas, on joue sa douzaine et sa colonne pour rembourser ses pertes.
interface Recovery {
  dozen: number; // Mise sur la douzaine, en pièces
  column: number; // Mise sur la colonne, en pièces
  tours: number; // Tours joués dans cette étape
}

interface Track {
  balance: number; // Gains moins mises de ce numéro dans la partie, en pièces
  recovery: Recovery | null; // null : encore joué en plein
}

interface RobyStore {
  tracks: Record<number, Track>; // Numéros qui ont perdu dans la partie
}

export const ROBY_TOURS = 7; // Par étape
// Numéros pleins joués en même temps, au maximum
const MAX_NUMBERS: Record<RobyGap, number> = { mini: 15, moyen: 12, maxi: 8 };

export const useRobyStore = create<RobyStore>(() => ({ tracks: {} }));

const getConfig = () =>
  useMethodConfigStore.getState().getMethodConfig("roby");

const getHistory = () =>
  useCommonMethodsStore.getState().history.map((spin) => spin.number);

const getTracks = (): [number, Track][] =>
  Object.entries(useRobyStore.getState().tracks).map(([number, track]) => [
    Number(number),
    track,
  ]);

// Tours entre deux sorties ; l'attente avant la première compte aussi
const getGaps = (positions: number[]): number[] =>
  positions.map((position, i) => position - (positions[i - 1] ?? -1) - 1);

const getTarget = (gaps: number[]): number => {
  const { robyGap } = getConfig();
  if (robyGap === "mini") return Math.min(...gaps);
  if (robyGap === "maxi") return Math.max(...gaps);
  return Math.round(gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length);
};

// Numéros à jouer en plein, avec leur tour (1 à 7), d'après tous les numéros
// sortis dans la session
export const getNumbers = (
  history = getHistory()
): { number: number; tour: number }[] => {
  const positions = new Map<number, number[]>();
  history.forEach((number, i) =>
    positions.set(number, [...(positions.get(number) ?? []), i])
  );
  const { tracks } = useRobyStore.getState();
  return [...positions]
    .filter(
      ([number, list]) =>
        list.length > 1 && !tracks[number]?.recovery // Sorti au moins deux fois
    )
    .map(([number, list]) => {
      const absence = history.length - 1 - list[list.length - 1];
      return { number, tour: absence - getTarget(getGaps(list)) + 1 };
    })
    .filter(({ tour }) => tour >= 1 && tour <= ROBY_TOURS)
    .sort((a, b) => a.number - b.number);
};

// Numéros à rembourser : leur mise sur la douzaine et sur la colonne
export const getRecoveries = (): { number: number; bets: Bet[] }[] =>
  getTracks().flatMap(([number, { recovery }]) => {
    const dozen = getDozen(number);
    const column = getColumn(number);
    if (!recovery || !dozen || !column) return [];
    const toAmount = (pieces: number) => round(getConfig().betUnit * pieces);
    return {
      number,
      bets: [
        { type: "dozen", value: dozen, amount: toAmount(recovery.dozen) },
        { type: "column", value: column, amount: toAmount(recovery.column) },
      ],
    };
  });

// Le numéro n'est pas sorti dans ses 7 tours : on passe à sa douzaine et à sa
// colonne
const startRecoveries = (tracks: [number, Track][], drawn: number) => {
  const playing = getNumbers().map(({ number }) => number);
  const canRecover = getConfig().robyRecovery !== "none";
  useRobyStore.setState({
    tracks: Object.fromEntries(
      tracks
        .filter(
          ([number, { recovery }]) =>
            recovery ||
            (number !== drawn &&
              (playing.includes(number) || (canRecover && number !== 0)))
        )
        .map(([number, track]) => [
          number,
          track.recovery || playing.includes(number)
            ? track
            : { ...track, recovery: { dozen: 1, column: 1, tours: 0 } },
        ])
    ),
  });
};

// Une pièce de plus après une perte, une de moins après un gain
const getNextStake = (pieces: number, isWon: boolean) =>
  isWon ? Math.max(1, pieces - 1) : pieces + 1;

// Étape douzaine et colonne après un tour ; null une fois terminée
const settle = (
  number: number,
  { balance, recovery }: Track,
  drawn: number
): Track | null => {
  if (!recovery) return null;
  const { dozen, column, tours } = recovery;
  const wins = (type: "dozen" | "column", value: number | null) =>
    value !== null && isWinning({ type, value, amount: 0 }, drawn);
  const hasDozen = wins("dozen", getDozen(number));
  const hasColumn = wins("column", getColumn(number));
  const result =
    balance + dozen * (hasDozen ? 2 : -1) + column * (hasColumn ? 2 : -1);
  const isOver =
    getConfig().robyRecovery === "tours" &&
    (number === drawn || tours + 1 >= ROBY_TOURS);
  if (result > 0 || isOver) return null;
  return {
    balance: result,
    recovery: {
      dozen: getNextStake(dozen, hasDozen),
      column: getNextStake(column, hasColumn),
      tours: tours + 1,
    },
  };
};

export const robyEngine: MethodEngine = {
  isEuropeanOnly: true,
  getMaxBets: () =>
    MAX_NUMBERS[getConfig().robyGap] +
    (getConfig().robyRecovery === "none" ? 0 : 6),
  getTarget: () => round(getConfig().minGain * getConfig().betUnit),
  start: () => useRobyStore.setState({ tracks: {} }),
  // Numéro noté sans avoir misé : les pertes et les mises ne changent pas
  observe: () => startRecoveries(getTracks(), getHistory().slice(-1)[0]),
  getBets: () => [
    ...getNumbers().map(
      ({ number }): Bet => ({
        type: "number",
        value: number,
        amount: getConfig().betUnit,
      })
    ),
    ...getRecoveries().flatMap(({ bets }) => bets),
  ],
  next: (drawn) => {
    const { tracks } = useRobyStore.getState();
    const played = getNumbers(getHistory().slice(0, -1));
    const lost = played
      .filter(({ number }) => number !== drawn)
      .map(({ number }): [number, Track] => [
        number,
        { balance: (tracks[number]?.balance ?? 0) - 1, recovery: null },
      ]);
    const recovering = getTracks().flatMap(([number, track]) => {
      const next = settle(number, track, drawn);
      return next ? [[number, next] as [number, Track]] : [];
    });
    // Les numéros encore en rattrapage ne se rejouent pas en plein
    useRobyStore.setState({ tracks: Object.fromEntries(recovering) });
    startRecoveries([...lost, ...recovering], drawn);
  },
};
