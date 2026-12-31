import { FC } from "react";
import { useCommonMethodsStore } from "../../store/useCommonMethodsStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import { formatRouletteNumber, isRed } from "../../utils/rouletteUtils";

const isZero = (n: number) => n === 0 || n === 37;

// Chaque ligne : des cases qui se partagent les numéros sortis
const GROUPS: { label: string; test: (n: number) => boolean }[][] = [
  [
    { label: "Rouge", test: isRed },
    { label: "Noir", test: (n) => !isZero(n) && !isRed(n) },
    { label: "0", test: isZero },
  ],
  [
    { label: "Pair", test: (n) => !isZero(n) && n % 2 === 0 },
    { label: "Impair", test: (n) => !isZero(n) && n % 2 === 1 },
  ],
  [
    { label: "1-18", test: (n) => n >= 1 && n <= 18 },
    { label: "19-36", test: (n) => n >= 19 && n <= 36 },
  ],
  [
    { label: "1ère Douz.", test: (n) => n >= 1 && n <= 12 },
    { label: "2ème Douz.", test: (n) => n >= 13 && n <= 24 },
    { label: "3ème Douz.", test: (n) => n >= 25 && n <= 36 },
  ],
  [
    { label: "C1", test: (n) => !isZero(n) && n % 3 === 1 },
    { label: "C2", test: (n) => !isZero(n) && n % 3 === 2 },
    { label: "C3", test: (n) => !isZero(n) && n % 3 === 0 },
  ],
];

// Répartition des numéros sortis pendant la session (en cours ou dernière)
const SessionTrends: FC = () => {
  const history = useCommonMethodsStore((state) => state.history);
  const numbers: number[] = history.map((s) => s.number);
  const doubleZero = useSettingsStore((state) => state.doubleZero);
  const zeroLabel = doubleZero || numbers.includes(37) ? "0 / 00" : "0";

  if (numbers.length === 0) {
    return (
      <div className="text-white/70 text-sm">
        Aucun numéro sorti pour cette session
      </div>
    );
  }

  const counts = new Map<number, number>();
  numbers.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1));
  const top = [...counts]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="h-full overflow-y-auto text-white text-sm space-y-1">
      <div>
        <span className="text-roulette-gold/80">Nombre de tours : </span>
        {numbers.length}
      </div>
      <div>
        <span className="text-roulette-gold/80">Les plus sortis : </span>
        {top.length
          ? top
              .map(([n, count]) => `${formatRouletteNumber(n)} (${count} fois)`)
              .join(", ")
          : "aucun numéro répété"}
      </div>
      {GROUPS.map((group) => (
        <div key={group[0].label} className="flex gap-1">
          {group.map(({ label, test }) => {
            const count = numbers.filter(test).length;
            const percent = Math.round((count / numbers.length) * 100);
            return (
              <div
                key={label}
                className="relative flex-1 border border-roulette-gold/20 rounded overflow-hidden"
              >
                <div
                  className="absolute inset-y-0 left-0 bg-roulette-gold/20"
                  style={{ width: `${percent}%` }}
                />
                <div className="relative flex flex-wrap justify-between gap-x-2 px-2 py-0.5">
                  <span>{test === isZero ? zeroLabel : label}</span>
                  <span>
                    {count} ({percent}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default SessionTrends;
