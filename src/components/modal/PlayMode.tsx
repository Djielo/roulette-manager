import { FC, ReactNode } from "react";
import { useRouletteStore } from "../../store/useRouletteStore";
import Choice from "../shared/Choice";
import NumberField from "../shared/NumberField";

const MODES = [
  { label: "Manuel", value: false },
  { label: "Semi-automatique", value: true },
];

// Façon d'enchaîner les méthodes cochées ; children s'affiche à gauche du choix
const PlayMode: FC<{ children?: ReactNode }> = ({ children }) => {
  const {
    semiAuto,
    setSemiAuto,
    maxRunning,
    setMaxRunning,
    cyclicMode,
    toggleCyclicMode,
    sessionLocked,
  } = useRouletteStore();

  return (
    <div className="mb-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {children}
        <Choice
          options={MODES}
          value={semiAuto}
          onChange={setSemiAuto}
          disabled={sessionLocked}
        />
        {semiAuto ? (
          <label className="flex items-center gap-2 text-white">
            <span>Méthodes en même temps, au maximum</span>
            <span className="w-16">
              <NumberField
                value={maxRunning}
                onChange={(value) => setMaxRunning(Math.max(1, value))}
                disabled={sessionLocked}
              />
            </span>
          </label>
        ) : (
          <label className="flex items-center gap-2 text-white">
            <input
              type="checkbox"
              disabled={sessionLocked}
              checked={cyclicMode}
              onChange={toggleCyclicMode}
              className="rounded border-roulette-gold/30"
            />
            <span>Mode cyclique</span>
          </label>
        )}
      </div>
      <p className="text-white/70 mt-2">
        {semiAuto
          ? "Chaque méthode cochée se lance toute seule dès qu'elle peut miser."
          : "Les méthodes cochées se jouent l'une après l'autre, dans l'ordre de la liste."}
      </p>
    </div>
  );
};

export default PlayMode;
