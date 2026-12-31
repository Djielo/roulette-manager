import { FC, ReactNode } from "react";
import { PanelProps } from "./types";

// Disposition des sixains, commune à SDC et Tiers sur Sixains
const SixainGrid: FC<PanelProps & { children: ReactNode }> = ({
  compact,
  children,
}) => (
  <div
    className={`grid gap-2 court:gap-1 ${
      compact
        ? "grid-cols-[repeat(auto-fill,minmax(9rem,1fr))]"
        : "grid-cols-2 sm:grid-cols-3"
    }`}
  >
    {children}
  </div>
);

export default SixainGrid;
