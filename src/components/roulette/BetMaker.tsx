import { FC } from "react";
import { formatNumber } from "../../utils/rouletteUtils";

export type BetType =
  | "number"
  | "cheval"
  | "chevalRangee"
  | "transversale"
  | "carre"
  | "sixain"
  | "dozen"
  | "column"
  | "simple";

interface BetMarkerProps {
  amount: number;
  type: BetType;
  isOverlapping?: boolean; // Sur téléphone, laisse voir le jeton voisin au travers
}

interface Shape {
  color: string;
  size: string; // Un gros montant élargit le jeton, sans changer sa hauteur
  rounded?: string;
  clip?: string; // Contour découpé
  text?: string; // Couleur du montant, noir sinon
}

const SIDE =
  "min-w-[clamp(0.75rem,3.7cqw,2rem)] h-[clamp(0.75rem,3.7cqw,2rem)] px-px";
const WIDE =
  "min-w-[clamp(1.1rem,5.2cqw,2.8rem)] h-[clamp(0.65rem,3cqw,1.6rem)]";

const CHEVAL: Shape = {
  color: "bg-jeton-cheval",
  size: SIDE,
  rounded: "rounded-sm",
};

// Une forme et une couleur par type de mise : la forme suffit à les distinguer,
// même sans voir les couleurs
const SHAPES: Record<BetType, Shape> = {
  // Maison renversée au toit arrondi, la pointe vers son numéro
  number: {
    color: "bg-jeton-plein",
    size: "min-w-[clamp(0.75rem,3.5cqw,1.9rem)] h-[clamp(0.9rem,3.9cqw,2.1rem)] px-px pb-[0.5cqw]",
    clip: "polygon(0% 35%, 2% 26%, 7% 18%, 15% 10%, 25% 5%, 37% 1%, 50% 0%, 63% 1%, 75% 5%, 85% 10%, 93% 18%, 98% 26%, 100% 35%, 100% 65%, 50% 100%, 0% 65%)",
    text: "text-white",
  },
  // Carré
  cheval: CHEVAL,
  chevalRangee: CHEVAL,
  // Losange
  carre: {
    color: "bg-jeton-carre",
    size: "min-w-[clamp(1.1rem,5cqw,2.7rem)] h-[clamp(1rem,4.6cqw,2.5rem)] px-[0.7cqw]",
    clip: "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)",
  },
  // Maison, la pointe vers ses trois numéros
  transversale: {
    color: "bg-jeton-transversale",
    size: "min-w-[clamp(0.75rem,3.5cqw,1.9rem)] h-[clamp(0.85rem,3.6cqw,1.95rem)] px-px pt-[1cqw]",
    clip: "polygon(50% 0, 100% 36%, 100% 100%, 0 100%, 0 36%)",
  },
  // Ovale
  sixain: {
    color: "bg-jeton-sixain",
    size: "min-w-[clamp(0.75rem,3.5cqw,1.9rem)] h-[clamp(0.6rem,2.6cqw,1.4rem)] px-px",
    rounded: "rounded-full",
  },
  // Hexagone allongé
  dozen: {
    color: "bg-jeton-douzaine",
    size: `${WIDE} px-[1cqw]`,
    clip: "polygon(18% 0, 82% 0, 100% 50%, 82% 100%, 18% 100%, 0 50%)",
  },
  // Étiquette, la pointe vers sa colonne
  column: {
    color: "bg-jeton-colonne",
    size: "min-w-[clamp(1rem,4.6cqw,2.5rem)] h-[clamp(0.65rem,3cqw,1.6rem)] pl-[1.2cqw] pr-[0.4cqw]",
    clip: "polygon(26% 0, 100% 0, 100% 100%, 26% 100%, 0 50%)",
  },
  // Rectangle
  simple: { color: "bg-jeton-simple", size: `${WIDE} px-0.5`, rounded: "rounded-sm" },
};

const BetMarker: FC<BetMarkerProps> = ({ amount, type, isOverlapping }) => {
  const { color, size, rounded, clip, text = "text-black" } = SHAPES[type];
  const style = clip ? { clipPath: clip } : undefined;

  // Fond noir et couleur posée dessus, un peu plus petite : ça fait le contour
  return (
    <div
      style={style}
      className={`relative ${size} ${rounded ?? ""} ${
        isOverlapping ? "opacity-85 sm:opacity-100" : ""
      } ${text} bg-black flex items-center justify-center leading-none text-[clamp(0.45rem,1.5cqw,0.8rem)] font-bold whitespace-nowrap`}
    >
      <div
        style={style}
        className={`absolute ${clip ? "inset-[1.5px]" : "inset-px"} ${
          rounded ?? ""
        } ${color}`}
      />
      <span className="relative">{formatNumber(amount)}</span>
    </div>
  );
};

export default BetMarker;
