import { FC } from "react";

interface BetGroupsProps {
  groups: { label: string; chips: { title: string; detail: string }[] }[];
}

// Mises en cours, rangées par groupe ; un groupe sans mise ne s'affiche pas
const BetGroups: FC<BetGroupsProps> = ({ groups }) => (
  <div className="space-y-2 court:space-y-1 text-sm">
    {groups
      .filter(({ chips }) => chips.length > 0)
      .map(({ label, chips }) => (
        <div key={label}>
          <div className="text-white/70">{label}</div>
          <div className="flex flex-wrap gap-1">
            {chips.map(({ title, detail }) => (
              <div
                key={title}
                className="px-2 py-0.5 rounded border border-green-400 bg-green-900/40 text-white"
              >
                <span className="font-bold">{title} :</span> {detail}
              </div>
            ))}
          </div>
        </div>
      ))}
  </div>
);

export default BetGroups;
