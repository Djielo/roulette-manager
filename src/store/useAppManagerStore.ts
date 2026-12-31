import { create } from "zustand";
import { useChasseStore } from "./useChasseStore";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodCapitalStore } from "./useMethodCapitalStore";
import { useMethodConfigStore } from "./useMethodConfigStore";
import { useMethodManagerStore } from "./useMethodManagerStore";
import { useSettingsStore } from "./useSettingsStore";

export interface Capital {
  initial: number; // Capital au début de la session
  current: number;
  evolution: {
    amount: number;
    percentage: number;
  };
}

export interface TimerState {
  duration: number; // en minutes
  remaining: number; // en secondes
}

export interface GameLimits {
  maxLoss: number;
  targetProfit: number;
}

export type StopReason =
  | "timer"
  | "maxLoss"
  | "targetProfit"
  | "capital"
  | "methodsDone";

export interface SessionState {
  isActive: boolean;
  stoppedBy: StopReason | null;
  lastSessionEndTime: number | null;
}

export interface StoreState {
  capital: Capital;
  timer: TimerState;
  limits: GameLimits;
  session: SessionState;
  sessionLocked: boolean;
  isPlaying: boolean;
  validationErrors: string[];
  notice: string | null; // Message d'information (fin de session, etc.)
}

export interface StoreActions {
  setCapital: (type: "initial" | "current", value: number) => void;
  setTimer: (value: number) => void;
  setMaxLoss: (value: number) => void;
  setTargetProfit: (value: number) => void;
  togglePlay: () => void;
  stopSession: (reason: StopReason) => void;
  checkLimits: () => boolean;
  reset: () => void;
  validateStartConditions: () => boolean;
  showError: (message: string) => void;
  clearValidationErrors: () => void;
  clearNotice: () => void;
}

const DEFAULT_CAPITAL: Capital = {
  initial: 30,
  current: 30,
  evolution: { amount: 0, percentage: 0 },
};

const DEFAULT_TIMER: TimerState = { duration: 20, remaining: 20 * 60 };

const DEFAULT_LIMITS: GameLimits = { maxLoss: 10, targetProfit: 5 };

const DEFAULT_SESSION: SessionState = {
  isActive: false,
  stoppedBy: null,
  lastSessionEndTime: null,
};

// Heure de fin gardée dans le navigateur : recharger la page n'annule pas l'attente
const END_TIME_KEY = "lastSessionEndTime";
const saveEndTime = () => {
  const now = Date.now();
  localStorage.setItem(END_TIME_KEY, String(now));
  return now;
};

const STOP_MESSAGES: Record<StopReason, string> = {
  timer: "Session terminée : le temps est écoulé.",
  maxLoss: "Session terminée : la perte maximale est atteinte.",
  targetProfit: "Session terminée : l'objectif de gain est atteint.",
  capital: "Session terminée : capital insuffisant pour la mise suivante.",
  methodsDone: "Session terminée : toutes les méthodes ont été jouées.",
};

// Un seul chronomètre à la fois pour toute l'application
let timerId: ReturnType<typeof setInterval> | undefined;

export const useAppManagerStore = create<StoreState & StoreActions>(
  (set, get) => ({
    capital: DEFAULT_CAPITAL,
    timer: DEFAULT_TIMER,
    limits: DEFAULT_LIMITS,
    session: {
      ...DEFAULT_SESSION,
      lastSessionEndTime: Number(localStorage.getItem(END_TIME_KEY)) || null,
    },
    sessionLocked: false,
    isPlaying: false,
    validationErrors: [],
    notice: null,

    setCapital: (type, value) => {
      set((state) => {
        const initial = type === "initial" ? value : state.capital.initial;
        // Changer le capital initial remet aussi le capital actuel à cette valeur
        const amount = value - initial;
        return {
          capital: {
            initial,
            current: value,
            evolution: {
              amount,
              percentage: initial !== 0 ? (amount / initial) * 100 : 0,
            },
          },
        };
      });
    },

    setTimer: (value) => {
      set({ timer: { duration: value, remaining: value * 60 } });
    },

    setMaxLoss: (value) => {
      set((state) => ({ limits: { ...state.limits, maxLoss: value } }));
    },

    setTargetProfit: (value) => {
      set((state) => ({ limits: { ...state.limits, targetProfit: value } }));
    },

    togglePlay: () => {
      const { sessionLocked, session, capital, timer } = get();
      if (sessionLocked) return;

      // Délai de sécurité entre deux sessions, réglable dans les paramètres
      const { waitMinutes } = useSettingsStore.getState();
      if (session.lastSessionEndTime) {
        const minutes = (Date.now() - session.lastSessionEndTime) / 60000;
        if (minutes < waitMinutes) {
          get().showError(
            `Vous devez attendre encore ${Math.ceil(
              waitMinutes - minutes
            )} min avant de pouvoir démarrer une nouvelle session`
          );
          return;
        }
      }

      if (!get().validateStartConditions()) return;

      // La nouvelle session part du capital actuel
      get().setCapital("initial", capital.current);
      set({
        isPlaying: true,
        sessionLocked: true,
        notice: null,
        timer: { ...timer, remaining: timer.duration * 60 },
        session: { ...DEFAULT_SESSION, isActive: true },
      });

      // Chronomètre calé sur l'heure de fin
      const endsAt = Date.now() + timer.duration * 60000;
      clearInterval(timerId);
      timerId = setInterval(() => {
        const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
        set((state) => ({ timer: { ...state.timer, remaining } }));
        saveEndTime();
        if (remaining === 0) get().stopSession("timer");
      }, 1000);

      const { methods, pendingMethods } = useCommonMethodsStore.getState();
      const skipped = methods.filter(
        (m) => pendingMethods.includes(m.id) && !m.ready
      );
      if (skipped.length > 0) {
        set({
          notice: `Pas encore programmé, donc passé pendant la session : ${skipped
            .map((m) => m.name)
            .join(", ")}`,
        });
      }

      useMethodManagerStore.getState().startFirstMethod();
    },

    stopSession: (reason) => {
      if (!get().isPlaying) return;
      clearInterval(timerId);

      // Les mises posées pour le tour suivant ne seront pas jouées : on les rend
      const { activeMethodId } = useCommonMethodsStore.getState();
      if (activeMethodId) {
        useMethodCapitalStore.getState().refundBets(activeMethodId);
      }

      // Déverrouiller : réglages modifiables et nouvelle session possible
      set({
        isPlaying: false,
        sessionLocked: false,
        notice: STOP_MESSAGES[reason],
        session: {
          isActive: false,
          stoppedBy: reason,
          lastSessionEndTime: saveEndTime(),
        },
      });
    },

    // Vérifie perte max et objectif de gain ; renvoie true si la session s'arrête
    checkLimits: () => {
      const { capital, limits } = get();
      const evolution = Number(capital.evolution.percentage.toFixed(6));
      if (evolution <= -limits.maxLoss) {
        get().stopSession("maxLoss");
        return true;
      }
      if (evolution >= limits.targetProfit) {
        get().stopSession("targetProfit");
        return true;
      }
      return false;
    },

    reset: () => {
      clearInterval(timerId);
      const { session } = get();

      set({
        capital: DEFAULT_CAPITAL,
        timer: DEFAULT_TIMER,
        limits: DEFAULT_LIMITS,
        session: {
          ...DEFAULT_SESSION,
          lastSessionEndTime: session.isActive
            ? saveEndTime()
            : session.lastSessionEndTime,
        },
        sessionLocked: false,
        isPlaying: false,
        validationErrors: [],
        notice: null,
      });

      // L'historique est vidé avant la Chasse, qui s'appuie dessus
      useCommonMethodsStore.getState().reset();
      useMethodCapitalStore.getState().reset();
      useChasseStore.getState().initializeChasse();
    },

    validateStartConditions: () => {
      const { capital, timer, limits } = get();
      const { pendingMethods, methods } = useCommonMethodsStore.getState();
      const { methodConfigs } = useMethodConfigStore.getState();
      const errors: string[] = [];

      if (capital.current < 30) {
        errors.push("Le capital de départ doit être d'au moins 30€");
      }
      if (timer.duration <= 0) {
        errors.push("Le temps de jeu doit être positif");
      }
      if (limits.maxLoss <= 0 || limits.maxLoss > 100) {
        errors.push("La perte maximale doit être comprise entre 0 et 100 %");
      }
      if (limits.targetProfit <= 0) {
        errors.push("L'objectif de gain doit être positif");
      }

      const selected = methods.filter((m) => pendingMethods.includes(m.id));
      const unconfigured = selected.filter(
        (m) => !methodConfigs[m.id]?.isConfigured
      );
      if (selected.length === 0) {
        errors.push("Aucune méthode n'a été sélectionnée");
      } else if (!selected.some((m) => m.ready)) {
        errors.push(
          `Pas encore programmé : ${selected.map((m) => m.name).join(", ")}`
        );
      } else if (unconfigured.length > 0) {
        errors.push(
          `Les méthodes suivantes ne sont pas configurées : ${unconfigured
            .map((m) => m.name)
            .join(", ")}`
        );
      }

      set({ validationErrors: errors });
      return errors.length === 0;
    },

    showError: (message) => set({ validationErrors: [message] }),
    clearValidationErrors: () => set({ validationErrors: [] }),
    clearNotice: () => set({ notice: null }),
  })
);
