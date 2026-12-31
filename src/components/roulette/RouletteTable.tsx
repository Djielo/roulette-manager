import { FC } from "react";
import { useRouletteStore } from "../../store/useRouletteStore";
import { RouletteNumber } from "../../types/roulette";
import { formatRouletteNumber } from "../../utils/rouletteUtils";
import BetsOverlay from "./BetsOverlay";

const RouletteTable: FC = () => {
  const { chasseState, getMethodConfig, isPlaying, activeMethodId, addSpin } =
    useRouletteStore();

  // Mises posées sur le tapis pour le prochain numéro
  const bets =
    isPlaying && activeMethodId === "chasse" && chasseState.phase === "play"
      ? chasseState.selectedNumbers.map((number) => ({
          type: "number" as const,
          value: number,
          amount: getMethodConfig("chasse").betUnit,
        }))
      : [];

  const renderNumber = (number: number) => (
    <div
      key={number}
      className={`${getNumberColor(
        number
      )} text-white py-[clamp(0.4rem,1.7vh,1rem)] flex items-center justify-center cursor-pointer hover:opacity-80`}
      onClick={() => addSpin(number as RouletteNumber)}
    >
      {formatRouletteNumber(number)}
    </div>
  );

  const renderText = (text: string, color = "green") => (
    <div
      key={text}
      className={`bg-roulette-${color} text-white py-[clamp(0.4rem,1.7vh,1rem)] flex items-center justify-center`}
    >
      {text}
    </div>
  );

  const getNumberColor = (num: number) => {
    if (num === 0 || num === 37) return "bg-roulette-green";
    const redNumbers = [
      1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36,
    ];
    return redNumbers.includes(num) ? "bg-roulette-red" : "bg-roulette-black";
  };

  return (
    <div className="max-w-4xl mx-auto p-4 pb-0 relative">
      {/* Grille du tapis */}
      <div className="grid grid-cols-14 grid-rows-5 gap-1">
        <div className="row-span-3 grid grid-rows-2 gap-1">
          {[0, 37].map((num) => renderNumber(num))}
        </div>

        <div className="col-span-12 row-span-3 grid grid-rows-3 gap-1">
          <div className="grid grid-cols-12 gap-1">
            {[3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36].map((num) =>
              renderNumber(num)
            )}
          </div>
          <div className="grid grid-cols-12 gap-1">
            {[2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35].map((num) =>
              renderNumber(num)
            )}
          </div>
          <div className="grid grid-cols-12 gap-1">
            {[1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34].map((num) =>
              renderNumber(num)
            )}
          </div>
        </div>

        <div className="row-span-3 col-start-14 grid grid-rows-3 gap-1">
          {["C3", "C2", "C1"].map((text) => renderText(text))}
        </div>

        <div className="row-span-2 row-start-4" />

        <div className="col-span-12 row-start-4 grid grid-cols-3 gap-1">
          {[
            { text: "1ère Douzaine", color: "green" },
            { text: "2ème Douzaine", color: "green" },
            { text: "3ème Douzaine", color: "green" },
          ].map(({ text, color }) => renderText(text, color))}
        </div>

        <div className="col-span-12 col-start-2 row-start-5 grid grid-cols-6 gap-1">
          {[
            { text: "1-18", color: "green" },
            { text: "PAIR", color: "green" },
            { text: "ROUGE", color: "red" },
            { text: "NOIR", color: "black" },
            { text: "IMPAIR", color: "green" },
            { text: "19-36", color: "green" },
          ].map(({ text, color }) => renderText(text, color))}
        </div>

        <div className="row-span-2 col-start-14 row-start-4" />
      </div>

      {/* N'afficher les mises que si nous sommes en phase de jeu */}
      {bets.length > 0 && (
        <div
          key={JSON.stringify(chasseState.selectedNumbers)}
          className="absolute pointer-events-none z-10"
          style={{
            left: "19px",
            right: "19px",
            top: "16px",
            bottom: "0",
          }}
        >
          <BetsOverlay bets={bets} />
        </div>
      )}
    </div>
  );
};

export default RouletteTable;
