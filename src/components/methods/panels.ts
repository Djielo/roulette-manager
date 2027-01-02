import { FC } from "react";
import BoosterMethod from "./BoosterMethod";
import ChasseMethod from "./ChasseMethod";
import ChevauxMethod from "./ChevauxMethod";
import OnebotMethod from "./OnebotMethod";
import RobyMethod from "./RobyMethod";
import { clapton } from "../../store/useClaptonStore";
import { neuveine } from "../../store/useNeuveineStore";
import { stratus } from "../../store/useStratusStore";
import { mutual } from "../../store/useMutualStore";
import { createSignalPanel } from "./SignalPanel";
import SDCMethod from "./SDCMethod";
import SixainsMethod from "./SixainsMethod";
import SuiveuseMethod from "./SuiveuseMethod";
import YantraMethod from "./YantraMethod";
import { PanelProps } from "./types";

// Panneau de chaque méthode
export const PANELS: Record<string, FC<PanelProps>> = {
  chasse: ChasseMethod,
  sdc: SDCMethod,
  sixains: SixainsMethod,
  chevaux: ChevauxMethod,
  booster: BoosterMethod,
  yantra: YantraMethod,
  suiveuse: SuiveuseMethod,
  roby: RobyMethod,
  onebot: OnebotMethod,
  clapton: createSignalPanel(clapton),
  neuveine: createSignalPanel(neuveine),
  stratus: createSignalPanel(stratus),
  mutual: createSignalPanel(mutual),
};
