import { FC } from "react";
import BetMarker from "./BetMaker";
import type { Bet as MethodBet } from "../../methods/types";
import { getZeros, useSettingsStore } from "../../store/useSettingsStore";
import { round } from "../../utils/rouletteUtils";
import { TransversaleValue } from "./betPositions";

type Bet =
  | MethodBet
  | { type: "simple"; value: string; amount: number }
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

      {/* Carrés : au croisement de leurs quatre numéros */}
      <div className="relative col-span-12 col-start-2 row-start-1 row-span-3">
        {bets
          .filter((bet) => bet.type === "carre")
          .map((bet) => {
            const value = Number(bet.value);
            return (
              <div
                key={value}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${(Math.floor((value - 1) / 3) + 1) * (100 / 12)}%`,
                  top: `${value % 3 === 1 ? 200 / 3 : 100 / 3}%`,
                }}
              >
                <BetMarker amount={bet.amount} type="carre" />
              </div>
            );
          })}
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
