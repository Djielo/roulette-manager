import { FC } from "react";

interface BetMarkerProps {
  amount: number;
  type?: "cheval" | "sixain" | "carre" | "transversale" | "default";
}

const BetMarker: FC<BetMarkerProps> = ({ amount, type = "default" }) => {
  // Déterminer la forme et la couleur selon le type
  const getStyles = (type: string) => {
    switch (type) {
      case "sixain":
        return "min-w-[clamp(1.35rem,5.5cqw,3rem)] px-1 h-[clamp(0.6rem,3.2cqw,1.75rem)] leading-none rounded-full bg-roulette-sixain";
      case "cheval":
        return "min-w-[clamp(1.2rem,4.2cqw,2.3rem)] px-0.5 h-[clamp(0.6rem,3.2cqw,1.75rem)] leading-none rounded-full bg-orange-400";
      case "carre":
        return "min-w-[clamp(1.2rem,4.2cqw,2.3rem)] px-0.5 h-[clamp(0.6rem,3.2cqw,1.75rem)] leading-none rounded-full bg-roulette-carre";
      case "transversale":
        return "w-8 h-8 rounded-full bg-roulette-transversale";
      default:
        return "min-w-[clamp(1.35rem,5.5cqw,3rem)] px-1 h-[clamp(0.6rem,3.2cqw,1.75rem)] leading-none rounded-full bg-yellow-300"; // Ovale jaune plus large pour les mises sur numéros
    }
  };

  return (
    <div className="flex items-center justify-center z-20">
      <div
        className={`${getStyles(
          type
        )} pointer-events-auto flex items-center justify-center text-[clamp(0.45rem,1.45cqw,0.75rem)] text-black font-bold border border-black`}
      >
        {amount}€
      </div>
    </div>
  );
};

export default BetMarker;
