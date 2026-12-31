import { FC, KeyboardEvent, useState } from "react";

interface NumberFieldProps {
  value: number;
  onChange: (value: number) => void;
  decimal?: boolean; // Accepte les centimes, avec une virgule ou un point
  min?: number; // Limite basse des flèches
  max?: number; // Limite haute
  step?: number; // Pas des flèches
  disabled?: boolean;
  className?: string;
}

// Champ numérique commun : saisie libre et flèches pour monter ou descendre
const NumberField: FC<NumberFieldProps> = ({
  value,
  onChange,
  decimal = false,
  min = 1,
  max = Infinity,
  step = 1,
  disabled,
  className = "bg-roulette-navy border border-roulette-gold/30 p-1 rounded w-full text-white",
}) => {
  // Garde le texte tel qu'il est tapé pendant la saisie
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (text: string) => {
    if (!(decimal ? /^\d*([.,]\d{0,2})?$/ : /^\d*$/).test(text)) return;
    const next = parseFloat(text.replace(",", ".")) || 0;
    if (next > max) return;
    setDraft(text);
    onChange(next);
  };

  const move = (direction: 1 | -1) => {
    if (direction === -1 && value <= min) return;
    const next = Number((value + direction * step).toFixed(2));
    setDraft(null);
    onChange(Math.min(max, Math.max(min, next)));
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    move(e.key === "ArrowUp" ? 1 : -1);
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        inputMode={decimal ? "decimal" : "numeric"}
        disabled={disabled}
        value={draft ?? String(value).replace(".", ",")}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => setDraft(null)}
        className={`${className} !pr-7 disabled:!text-gray-400 disabled:!border-gray-600 disabled:cursor-not-allowed`}
      />
      {!disabled && (
        <div className="absolute inset-y-px right-px w-6 flex flex-col text-[0.6rem] leading-none text-roulette-gold/80">
          {([1, -1] as const).map((direction) => (
            <button
              key={direction}
              type="button"
              tabIndex={-1}
              onClick={() => move(direction)}
              aria-label={direction === 1 ? "Augmenter" : "Diminuer"}
              className="flex-1 flex items-center justify-center rounded hover:bg-roulette-gold/20 hover:text-roulette-gold"
            >
              {direction === 1 ? "▲" : "▼"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default NumberField;
