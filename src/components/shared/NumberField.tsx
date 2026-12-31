import { FC, useState } from "react";

interface NumberFieldProps {
  value: number;
  onChange: (value: number) => void;
  decimal?: boolean; // Accepte les centimes, avec une virgule ou un point
  min?: number;
  disabled?: boolean;
  className?: string;
}

// Champ numérique commun : garde le texte tel qu'il est tapé pendant la saisie
const NumberField: FC<NumberFieldProps> = ({
  value,
  onChange,
  decimal = false,
  min = 1,
  disabled,
  className = "bg-roulette-navy border border-roulette-gold/30 p-1 rounded w-full text-white",
}) => {
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (text: string) => {
    if (!(decimal ? /^\d*([.,]\d{0,2})?$/ : /^\d*$/).test(text)) return;
    setDraft(text);
    onChange(parseFloat(text.replace(",", ".")) || 0);
  };

  return (
    <input
      type={decimal ? "text" : "number"}
      inputMode={decimal ? "decimal" : "numeric"}
      min={decimal ? undefined : min}
      disabled={disabled}
      value={draft ?? String(value).replace(".", decimal ? "," : ".")}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={() => setDraft(null)}
      className={className}
    />
  );
};

export default NumberField;
