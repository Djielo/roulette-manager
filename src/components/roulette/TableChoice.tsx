import { FC } from "react";
import { useMethodManagerStore } from "../../store/useMethodManagerStore";
import { useSettingsStore } from "../../store/useSettingsStore";

const TABLES = [
  { label: "0", title: "Un seul zéro (37 numéros)", value: false },
  { label: "0 et 00", title: "Deux zéros (38 numéros)", value: true },
];

// Type de table, modifiable à tout moment, même en pleine session
const TableChoice: FC = () => {
  const { doubleZero, setDoubleZero } = useSettingsStore();

  const choose = (value: boolean) => {
    if (value === doubleZero) return;
    setDoubleZero(value);
    useMethodManagerStore.getState().replaceBets();
  };

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
      <span className="text-roulette-gold/80">Table :</span>
      <div className="flex rounded border border-roulette-gold/50 overflow-hidden">
        {TABLES.map(({ label, title, value }) => (
          <button
            key={label}
            title={title}
            aria-pressed={value === doubleZero}
            onClick={() => choose(value)}
            className={`px-3 py-1 whitespace-nowrap ${
              value === doubleZero
                ? "bg-roulette-gold text-black font-bold"
                : "text-white hover:bg-white/10"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TableChoice;
