import { FC } from "react";
import { formatPercent } from "../../utils/rouletteUtils";
import Field from "../shared/Field";
import NumberField from "../shared/NumberField";

interface ClosedCasinoFieldsProps {
  duration: number; // Temps d'une session (min)
  time: number;
  onTimeChange: (value: number) => void;
  loss: number;
  onLossChange: (value: number) => void;
}

const inputStyle = "bg-roulette-roi text-white text-base p-2 rounded w-full";

// Réglages de l'alerte « casino fermé au gain »
const ClosedCasinoFields: FC<ClosedCasinoFieldsProps> = ({
  duration,
  time,
  onTimeChange,
  loss,
  onLossChange,
}) => (
  <fieldset className="border border-roulette-gold/30 rounded p-3 space-y-3">
    <legend className="px-2 text-roulette-gold">Casino fermé au gain</legend>
    <Field label="Alerte après (% du temps d'une session)">
      <NumberField
        value={time}
        onChange={(value) => onTimeChange(Math.min(100, value))}
        className={inputStyle}
      />
    </Field>
    <Field label="Perte acceptée, au maximum (% du capital)">
      <NumberField
        decimal
        min={0}
        value={loss}
        onChange={onLossChange}
        className={inputStyle}
      />
    </Field>
    <p className="text-white/70 text-sm">
      {time >= 100
        ? "Pas d'alerte."
        : `Après ${Math.round((duration * time) / 100)} min de jeu, si vous êtes autour de 0 (${formatPercent(
            loss
          )} de perte au maximum), une fenêtre vous propose d'arrêter. 100 = pas d'alerte.`}
    </p>
  </fieldset>
);

export default ClosedCasinoFields;
