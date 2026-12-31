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
      )} text-white flex items-center justify-center cursor-pointer hover:opacity-80`}
      onClick={() => addSpin(number as RouletteNumber)}
    >
      {formatRouletteNumber(number)}
    </div>
  );

  const renderText = (text: string, color = "green") => (
    <div
      key={text}
      className={`bg-roulette-${color} text-white flex items-center justify-center`}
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

  // Le tapis garde toujours les mêmes proportions : tout dépend de sa largeur (cqw)
  return (
    <div className="w-full large:max-w-[115vh] mx-auto p-4 court:p-2 pb-0">
      <div className="[container-type:inline-size] max-w-[54rem] mx-auto">
        <div className="relative aspect-[14/4.6] text-[clamp(0.6rem,2.2cqw,1rem)] leading-none">
          {/* Grille du tapis */}
          <div className="grid grid-cols-14 grid-rows-5 gap-tapis h-full">
            <div className="row-span-3 grid grid-rows-2 gap-tapis">
              {[0, 37].map((num) => renderNumber(num))}
        </div>

        <div className="col-span-12 row-span-3 grid grid-rows-3 gap-tapis">
          <div className="grid grid-cols-12 gap-tapis">
            {[3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36].map((num) =>
              renderNumber(num)
            )}
          </div>
          <div className="grid grid-cols-12 gap-tapis">
            {[2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35].map((num) =>
              renderNumber(num)
            )}
          </div>
          <div className="grid grid-cols-12 gap-tapis">
            {[1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34].map((num) =>
              renderNumber(num)
            )}
          </div>
        </div>

        <div className="row-span-3 col-start-14 grid grid-rows-3 gap-tapis">
          {["C3", "C2", "C1"].map((text) => renderText(text))}
        </div>

        <div className="row-span-2 row-start-4" />

        <div className="col-span-12 col-start-2 row-start-4 grid grid-cols-3 gap-tapis">
          {[
            { text: "1ère Douzaine", color: "green" },
            { text: "2ème Douzaine", color: "green" },
            { text: "3ème Douzaine", color: "green" },
          ].map(({ text, color }) => renderText(text, color))}
        </div>

        <div className="col-span-12 col-start-2 row-start-5 grid grid-cols-6 gap-tapis">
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

      {/* Mises posées, sur la même grille que le tapis */}
      {bets.length > 0 && (
        <div className="absolute inset-0 pointer-events-none z-10">
          <BetsOverlay bets={bets} />
        </div>
      )}
        </div>
      </div>
    </div>
  );
};

export default RouletteTable;
