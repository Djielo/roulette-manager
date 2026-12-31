import { FC, ReactNode } from "react";

interface PanelHeaderProps {
  phase: string;
  compact?: boolean;
  children: ReactNode;
}

// Phase de la méthode et explication ; en compact, l'explication seule
const PanelHeader: FC<PanelHeaderProps> = ({ phase, compact, children }) =>
  compact ? (
    <div className="text-white/70 text-sm mb-1">{children}</div>
  ) : (
    <div className="mb-4 court:mb-1 text-center">
      <div className="text-roulette-gold text-xl">Phase : {phase}</div>
      <div className="text-white/70">{children}</div>
    </div>
  );

export default PanelHeader;
