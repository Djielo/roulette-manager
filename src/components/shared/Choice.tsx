import { ReactNode } from "react";

interface ChoiceProps<T> {
  options: { label: ReactNode; title?: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

// Un seul choix parmi quelques boutons côte à côte
const Choice = <T,>({ options, value, onChange, disabled }: ChoiceProps<T>) => (
  <div
    className={`flex rounded border border-roulette-gold/50 overflow-hidden text-sm ${
      disabled ? "opacity-50" : ""
    }`}
  >
    {options.map((option) => (
      <button
        key={String(option.value)}
        type="button"
        title={option.title}
        disabled={disabled}
        aria-pressed={option.value === value}
        onClick={() => onChange(option.value)}
        className={`px-3 py-1 whitespace-nowrap disabled:cursor-not-allowed ${
          option.value === value
            ? "bg-roulette-gold text-black font-bold"
            : "text-white enabled:hover:bg-white/10"
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);

export default Choice;
