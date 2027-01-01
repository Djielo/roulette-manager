import { FC } from "react";
import { useAppManagerStore } from "../../store/useAppManagerStore";
import { getTableName, useSettingsStore } from "../../store/useSettingsStore";
import Choice from "../shared/Choice";

const TABLES = [
  { label: getTableName(false), title: "Un seul zéro (37 numéros)", value: false },
  { label: getTableName(true), title: "0 et 00 (38 numéros)", value: true },
];

// Type de table, le même pendant toute la session
const TableChoice: FC = () => {
  const { doubleZero, setDoubleZero } = useSettingsStore();
  const sessionLocked = useAppManagerStore((state) => state.sessionLocked);

  return (
    <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
      <span className="text-roulette-gold/80">Table :</span>
      <Choice
        options={TABLES}
        value={doubleZero}
        onChange={setDoubleZero}
        disabled={sessionLocked}
      />
    </div>
  );
};

export default TableChoice;
