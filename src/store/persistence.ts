import { StoreApi } from "zustand";
import { useAppManagerStore } from "./useAppManagerStore";
import { useBoosterStore } from "./useBoosterStore";
import { useChasseStore } from "./useChasseStore";
import { useChevauxStore } from "./useChevauxStore";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodCapitalStore } from "./useMethodCapitalStore";
import { useMethodManagerStore } from "./useMethodManagerStore";
import { clapton } from "./useClaptonStore";
import { neuveine } from "./useNeuveineStore";
import { stratus } from "./useStratusStore";
import { mutual } from "./useMutualStore";
import { useOnebotStore } from "./useOnebotStore";
import { useRobyStore } from "./useRobyStore";
import { useSdcStore } from "./useSdcStore";
import { useSixainsStore } from "./useSixainsStore";
import { useSuiveuseStore } from "./useSuiveuseStore";
import { useYantraStore } from "./useYantraStore";

// Tout l'état du jeu est gardé dans le navigateur à chaque changement, puis
// remis en place à l'ouverture : une coupure ne fait rien perdre.
// (Les mises de base et les paramètres ont leur propre sauvegarde.)
const KEY = "game";
const STORES: Record<string, StoreApi<object>> = {
  app: useAppManagerStore,
  methods: useCommonMethodsStore,
  capital: useMethodCapitalStore,
  manager: useMethodManagerStore,
  chasse: useChasseStore,
  sdc: useSdcStore,
  sixains: useSixainsStore,
  chevaux: useChevauxStore,
  booster: useBoosterStore,
  yantra: useYantraStore,
  suiveuse: useSuiveuseStore,
  roby: useRobyStore,
  onebot: useOnebotStore,
  clapton: clapton.useStore,
  neuveine: neuveine.useStore,
  stratus: stratus.useStore,
  mutual: mutual.useStore,
};

const restore = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!saved) return;
    // Session enregistrée avant le semi-automatique : une seule méthode en jeu
    if (saved.manager && !saved.manager.running) {
      const { bets, playedTours } = saved.manager;
      const methodId = saved.methods.activeMethodId;
      saved.manager.running = methodId ? [{ methodId, bets, playedTours }] : [];
    }
    // Une méthode ajoutée depuis la sauvegarde garde son état de départ
    Object.entries(STORES).forEach(([name, store]) => {
      if (saved[name]) store.setState(saved[name]);
    });
  } catch {
    localStorage.removeItem(KEY); // Sauvegarde illisible : on repart à neuf
  }
};

// Une seule écriture, une fois que tous les stores sont à jour
let isPending = false;
const save = () => {
  if (isPending) return;
  isPending = true;
  queueMicrotask(() => {
    isPending = false;
    const states = Object.fromEntries(
      Object.entries(STORES).map(([name, store]) => [name, store.getState()])
    );
    // La liste des méthodes vient toujours du code, pas de la sauvegarde
    localStorage.setItem(
      KEY,
      JSON.stringify({ ...states, methods: { ...states.methods, methods: undefined } })
    );
  });
};

restore();
Object.values(STORES).forEach((store) => store.subscribe(save));
useAppManagerStore.getState().resumeSession();
