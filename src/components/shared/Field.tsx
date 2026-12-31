import { FC, ReactNode } from "react";

// Libellé et champ de saisie
const Field: FC<{ label: string; children: ReactNode }> = ({
  label,
  children,
}) => (
  <label className="flex flex-col justify-end text-roulette-gold/80 text-sm">
    <span className="mb-2">{label}</span>
    {children}
  </label>
);

export default Field;
