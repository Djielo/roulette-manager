import { loadSetup, saveSetup } from "../utils/savedSetup";
import { useAppManagerStore } from "./useAppManagerStore";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodCapitalStore } from "./useMethodCapitalStore";

// Garde les réglages et le capital dans le navigateur à chaque changement
const persist = () => {
  const { capital, timer, limits } = useAppManagerStore.getState();
  const { pendingMethods, cyclicMode, activeMethodId } =
    useCommonMethodsStore.getState();
  // Les mises posées mais pas encore jouées font toujours partie du capital
  const stake = activeMethodId
    ? useMethodCapitalStore.getState().methodCapital[activeMethodId]?.stake ?? 0
    : 0;

  saveSetup({
    capital: Number((capital.current + stake).toFixed(2)),
    duration: timer.duration,
    maxLoss: limits.maxLoss,
    targetProfit: limits.targetProfit,
    pendingMethods,
    cyclicMode,
    started: loadSetup()?.started ?? false,
  });
};

useAppManagerStore.subscribe(persist);
useCommonMethodsStore.subscribe(persist);
