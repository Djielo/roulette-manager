import { FC } from "react";
import BetMarker from "./BetMaker";
import type { Bet as MethodBet } from "../../methods/types";
import { getZeros, useSettingsStore } from "../../store/useSettingsStore";
import { getSixain, round } from "../../utils/rouletteUtils";

type Bet =
  | MethodBet
  | { type: "simple"; value: string; amount: number }
  | { type: "transversale"; value: number; amount: number }; // Premier numéro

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

// Le jeton est centré sur la ligne
const EDGES = {
  top: "left-1/2 top-0 -translate-x-1/2 -translate-y-[54%]", // La pointe reste au-dessus du numéro
  bottom: "left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2",
  // Juste après le texte C1, C2, C3 : un gros montant s'étend vers l'extérieur
  right: "left-[calc(50%+0.75em+2px)] top-1/2 -translate-y-1/2",
};

interface BetsOverlayProps {
  bets: Bet[];
}

const BetsOverlay: FC<BetsOverlayProps> = ({ bets: allBets }) => {
  const bets = merge(allBets);
  const zeros = getZeros(useSettingsStore((state) => state.doubleZero));

  // Un sixain et ses deux transversales se touchent sur la même ligne
  const hasSixain = (sixain: number) =>
    bets.some((b) => b.type === "sixain" && b.value === sixain);
  const hasTransversale = (sixain: number) =>
    bets.some(
      (b) => b.type === "transversale" && getSixain(Number(b.value)) === sixain
    );

  // Case du tapis, avec son jeton à cheval sur un de ses bords
  const renderCell = (
    type: Bet["type"],
    value: number | string,
    edge: keyof typeof EDGES,
    isOverlapping = false
  ) => {
    const bet = bets.find((b) => b.type === type && b.value === value);
    return (
      <div key={value} className="w-full h-full relative">
        {bet && (
          <div className={`absolute ${EDGES[edge]}`}>
            <BetMarker
              amount={bet.amount}
              type={type}
              isOverlapping={isOverlapping}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-14 grid-rows-5 gap-tapis h-full">
      <div className="row-span-3 row-start-1 grid auto-rows-fr gap-tapis">
        {zeros.map((num) => renderCell("number", num, "top"))}
      </div>

      <div className="col-span-12 col-start-2 row-start-1 row-span-3 grid grid-rows-3 gap-tapis">
        {[3, 2, 1].map((first) => (
          <div key={first} className="grid grid-cols-12 gap-tapis">
            {Array.from({ length: 12 }, (_, i) =>
              renderCell("number", first + i * 3, "top")
            )}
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

      {/* Transversales (1-2-3, 4-5-6...) : sous le premier de leurs numéros */}
      <div className="col-span-12 col-start-2 row-start-3 grid grid-cols-12 gap-tapis">
        {Array.from({ length: 12 }, (_, i) =>
          renderCell(
            "transversale",
            i * 3 + 1,
            "bottom",
            hasSixain(Math.floor(i / 2) + 1)
          )
        )}
      </div>

      {/* Sixains : à cheval sur les deux rangées, au bord du tapis */}
      <div className="col-span-12 col-start-2 row-start-3 grid grid-cols-6 gap-tapis">
        {[1, 2, 3, 4, 5, 6].map((sixain) =>
          renderCell("sixain", sixain, "bottom", hasTransversale(sixain))
        )}
      </div>

      <div className="row-span-3 col-start-14 row-start-1 grid grid-rows-3 gap-tapis">
        {[3, 2, 1].map((column) => renderCell("column", column, "right"))}
      </div>

      <div className="col-span-12 col-start-2 row-start-4 grid grid-cols-3 gap-tapis">
        {[1, 2, 3].map((dozen) => renderCell("dozen", dozen, "bottom"))}
      </div>

      <div className="col-span-12 col-start-2 row-start-5 grid grid-cols-6 gap-tapis">
        {["1-18", "PAIR", "ROUGE", "NOIR", "IMPAIR", "19-36"].map((value) =>
          renderCell("simple", value, "bottom")
        )}
      </div>
    </div>
  );
};

export default BetsOverlay;
