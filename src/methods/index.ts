import { boosterEngine } from "../store/useBoosterStore";
import { chasseEngine } from "../store/useChasseStore";
import { chevauxEngine } from "../store/useChevauxStore";
import { clapton } from "../store/useClaptonStore";
import { neuveine } from "../store/useNeuveineStore";
import { stratus } from "../store/useStratusStore";
import { mutual } from "../store/useMutualStore";
import { onebotEngine } from "../store/useOnebotStore";
import { robyEngine } from "../store/useRobyStore";
import { sdcEngine } from "../store/useSdcStore";
import { sixainsEngine } from "../store/useSixainsStore";
import { suiveuseEngine } from "../store/useSuiveuseStore";
import { yantraEngine } from "../store/useYantraStore";
import { MethodEngine } from "./types";

// Une fonction, car les stores s'importent entre eux au chargement
export const getEngine = (methodId: string): MethodEngine =>
  ({
    chasse: chasseEngine,
    sdc: sdcEngine,
    sixains: sixainsEngine,
    chevaux: chevauxEngine,
    booster: boosterEngine,
    yantra: yantraEngine,
    suiveuse: suiveuseEngine,
    roby: robyEngine,
    onebot: onebotEngine,
    clapton: clapton.engine,
    neuveine: neuveine.engine,
    stratus: stratus.engine,
    mutual: mutual.engine,
  }[methodId] as MethodEngine);
