import { FC } from "react";
import BetMarker from "./BetMaker";
import type { Bet as MethodBet } from "../../methods/types";
import { getZeros, useSettingsStore } from "../../store/useSettingsStore";
import { round } from "../../utils/rouletteUtils";
import {
  CarreValueHight,
  CarreValueLow,
  TransversaleValue,
} from "./betPositions";

type Bet =
  | MethodBet
  | { type: "simple"; value: string; amount: number }
  | { type: "carre"; value: CarreValueHight | CarreValueLow; amount: number }
  | { type: "transversale"; value: TransversaleValue; amount: number };

// Un seul jeton par case : on additionne les mises posées au même endroit
const merge = (bets: Bet[]): Bet[] => {
  const merged = new Map<string, Bet>();
  bets.forEach((bet) => {
    const key = `${bet.type}-${bet.value}`;
    const amount = round((merged.get(key)?.amount ?? 0) + bet.amount);
    merged.set(key, { ...bet, amount });
  });
  return [...merged.values()];
};

interface BetsOverlayProps {
  bets: Bet[];
}

const BetsOverlay: FC<BetsOverlayProps> = ({ bets: allBets }) => {
  const bets = merge(allBets);
  const zeros = getZeros(useSettingsStore((state) => state.doubleZero));

  // Case du tapis, avec son jeton posé sur le bord du haut
  const renderCell = (type: Bet["type"], value: number | string) => {
    const bet = bets.find((b) => b.type === type && b.value === value);
    return (
      <div key={value} className="w-full h-full relative">
        {bet && (
          <div
            className="absolute inset-0 flex items-start justify-center"
            style={{ top: "calc(-5px - 0.6cqw)" }}
          >
            <BetMarker amount={bet.amount} />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-14 grid-rows-5 gap-tapis h-full">
      <div className="row-span-3 row-start-1 grid auto-rows-fr gap-tapis">
        {zeros.map((num) => renderCell("number", num))}
      </div>

      <div className="col-span-12 col-start-2 row-start-1 row-span-3 grid grid-rows-3 gap-tapis">
        {[3, 2, 1].map((first) => (
          <div key={first} className="grid grid-cols-12 gap-tapis">
            {Array.from({ length: 12 }, (_, i) =>
              renderCell("number", first + i * 3)
            )}
          </div>
        ))}

        {/* Carrés niveau haut (1-2-4-5, 4-5-7-8, etc.) */}
        {bets
          .filter((bet) => bet.type === "carre" && isCarreHigh(bet.value))
          .map((bet) => (
            <div
              key={bet.value}
              className="absolute"
              style={{
                left: getCarreHightPosition(bet.value as CarreValueHight),
                top: "15%",
              }}
            >
              <BetMarker amount={bet.amount} type="carre" />
            </div>
          ))}

        {/* Carrés niveau bas (2-3-5-6, 5-6-8-9, etc.) */}
        {bets
          .filter((bet) => bet.type === "carre" && !isCarreHigh(bet.value))
          .map((bet) => (
            <div
              key={bet.value}
              className="absolute"
              style={{
                left: getCarreLowPosition(bet.value as CarreValueLow),
                top: "37%",
              }}
            >
              <BetMarker amount={bet.amount} type="carre" />
            </div>
          ))}

        {/* Transversales */}
        {bets
          .filter((bet) => bet.type === "transversale")
          .map((bet) => (
            <div
              key={bet.value}
              className="absolute"
              style={{
                left: getTransversalePosition(bet.value as TransversaleValue),
                top: "58%", // Position verticale ajustable
              }}
            >
              <BetMarker amount={bet.amount} type="transversale" />
            </div>
          ))}
      </div>

      {/* Chevaux : sur la ligne entre deux numéros voisins (1-4, 2-5...) */}
      <div className="col-span-12 col-start-2 row-start-1 row-span-3 grid grid-rows-3 gap-tapis">
        {[3, 2, 1].map((first) => (
          <div key={first} className="grid grid-cols-6 gap-tapis">
            {Array.from({ length: 6 }, (_, i) => {
              const bet = bets.find(
                (b) => b.type === "cheval" && b.value === first + i * 6
              );
              return (
                <div key={i} className="flex items-center justify-center">
                  {bet && <BetMarker amount={bet.amount} type="cheval" />}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Sixains : à cheval sur les deux rangées, au bord du tapis */}
      <div className="col-span-12 col-start-2 row-start-3 grid grid-cols-6 gap-tapis">
        {[1, 2, 3, 4, 5, 6].map((sixain) => {
          const bet = bets.find(
            (b) => b.type === "sixain" && b.value === sixain
          );
          return (
            <div key={sixain} className="relative">
              {bet && (
                <div className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2">
                  <BetMarker amount={bet.amount} type="sixain" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="row-span-3 col-start-14 row-start-1 grid grid-rows-3 gap-tapis">
        {[3, 2, 1].map((column) => renderCell("column", column))}
      </div>

      <div className="col-span-12 col-start-2 row-start-4 grid grid-cols-3 gap-tapis">
        {[1, 2, 3].map((dozen) => renderCell("dozen", dozen))}
      </div>

      <div className="col-span-12 col-start-2 row-start-5 grid grid-cols-6 gap-tapis">
        {["1-18", "PAIR", "ROUGE", "NOIR", "IMPAIR", "19-36"].map((value) =>
          renderCell("simple", value)
        )}
      </div>
    </div>
  );
};

// Helper pour la position des carrés haut
const getCarreHightPosition = (value: CarreValueHight): string => {
  const positions_carres: Record<CarreValueHight, string> = {
    "1-2-4-5": "12.3%",
    "4-5-7-8": "20%",
    "7-8-10-11": "27.4%",
    "10-11-13-14": "35%",
    "13-14-16-17": "42.4%",
    "16-17-19-20": "50%",
    "19-20-22-23": "57.5%",
    "22-23-25-26": "65%",
    "25-26-28-29": "73%",
    "28-29-31-32": "80%",
    "31-32-34-35": "87.5%",
  };
  return positions_carres[value];
};

// Helper pour la position des carrés bas
const getCarreLowPosition = (value: CarreValueLow): string => {
  const positions_carres: Record<CarreValueLow, string> = {
    "2-3-5-6": "12.3%",
    "5-6-8-9": "20%",
    "8-9-11-12": "27.4%",
    "11-12-14-15": "35%",
    "14-15-17-18": "42.4%",
    "17-18-20-21": "50%",
    "20-21-23-24": "57.5%",
    "23-24-26-27": "65%",
    "26-27-29-30": "73%",
    "29-30-32-33": "80%",
    "32-33-35-36": "87.5%",
  };
  return positions_carres[value];
};

// Helper pour distinguer les carrés hauts des bas
const isCarreHigh = (value: string | number): value is CarreValueHight => {
  return [
    "1-2-4-5",
    "4-5-7-8",
    "7-8-10-11",
    "10-11-13-14",
    "13-14-16-17",
    "16-17-19-20",
    "19-20-22-23",
    "22-23-25-26",
    "25-26-28-29",
    "28-29-31-32",
    "31-32-34-35",
  ].includes(value as string);
};

// Helper pour la position des transversales
const getTransversalePosition = (value: TransversaleValue): string => {
  const positions_transversales: Record<TransversaleValue, string> = {
    "1-2-3": "8.25%",
    "4-5-6": "16%",
    "7-8-9": "23.5%",
    "10-11-12": "31.25%",
    "13-14-15": "38.75%",
    "16-17-18": "46.25%",
    "19-20-21": "53.5%",
    "22-23-24": "61.25%",
    "25-26-27": "68.75%",
    "28-29-30": "76.5%",
    "31-32-33": "83.75%",
    "34-35-36": "91.75%",
  };
  return positions_transversales[value];
};

export default BetsOverlay;
