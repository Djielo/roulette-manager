import { FC } from "react";
import ChasseMethod from "./ChasseMethod";
import ChevauxMethod from "./ChevauxMethod";
import SDCMethod from "./SDCMethod";
import SixainsMethod from "./SixainsMethod";
import { PanelProps } from "./types";

// Panneau de chaque méthode
export const PANELS: Record<string, FC<PanelProps>> = {
  chasse: ChasseMethod,
  sdc: SDCMethod,
  sixains: SixainsMethod,
  chevaux: ChevauxMethod,
};
