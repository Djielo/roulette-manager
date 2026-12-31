import { create } from "zustand";
import { clearSetup, loadSetup, saveSetup } from "../utils/savedSetup";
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
  startIndex: number; // Position du premier numéro de la session dans l'historique
}

// Étapes de la fenêtre de préparation
export const SETUP_STEPS = {
  capital: 1, // Capital et sécurité
  session: 2, // Choix et configuration des méthodes
  settings: 3, // Paramètres
  ready: 4, // Récapitulatif et démarrage
} as const;

export interface StartError {
  step: number; // Étape où corriger le problème
  message: string;
  unconfigured?: boolean; // Mise de base jamais validée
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
  setupStep: number | null; // Étape affichée, null = fenêtre fermée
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
  getStartErrors: () => StartError[];
  setSetupStep: (step: number | null) => void;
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
  startIndex: 0,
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

// Dernière préparation, reprise à l'ouverture de la page
const saved = loadSetup();

// Un seul chronomètre à la fois pour toute l'application
let timerId: ReturnType<typeof setInterval> | undefined;

export const useAppManagerStore = create<StoreState & StoreActions>(
  (set, get) => ({
    capital: saved
      ? { ...DEFAULT_CAPITAL, initial: saved.capital, current: saved.capital }
      : DEFAULT_CAPITAL,
    timer: saved
      ? { duration: saved.duration, remaining: saved.duration * 60 }
      : DEFAULT_TIMER,
    limits: saved
      ? { maxLoss: saved.maxLoss, targetProfit: saved.targetProfit }
      : DEFAULT_LIMITS,
    session: {
      ...DEFAULT_SESSION,
      lastSessionEndTime: Number(localStorage.getItem(END_TIME_KEY)) || null,
    },
    sessionLocked: false,
    isPlaying: false,
    validationErrors: [],
    notice: null,
    setupStep: SETUP_STEPS.capital, // La préparation s'ouvre à chaque arrivée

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
      const { sessionLocked, session, capital, timer, limits } = get();
      if (sessionLocked) return;

      // Il manque un réglage : on ouvre la préparation à la bonne étape
      const [error] = get().getStartErrors();
      if (error) {
        set({ setupStep: error.step });
        return;
      }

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

      // La nouvelle session part du capital actuel
      get().setCapital("initial", capital.current);
      set({
        isPlaying: true,
        sessionLocked: true,
        notice: null,
        setupStep: null,
        validationErrors: [],
        timer: { ...timer, remaining: timer.duration * 60 },
        session: {
          ...DEFAULT_SESSION,
          isActive: true,
          startIndex: useCommonMethodsStore.getState().history.length,
        },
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

      const { methods, pendingMethods, cyclicMode } =
        useCommonMethodsStore.getState();
      saveSetup({
        capital: capital.current,
        duration: timer.duration,
        maxLoss: limits.maxLoss,
        targetProfit: limits.targetProfit,
        pendingMethods,
        cyclicMode,
      });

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
          ...get().session,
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
      clearSetup();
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

    getStartErrors: () => {
      const { capital, timer, limits } = get();
      const { pendingMethods, methods } = useCommonMethodsStore.getState();
      const { methodConfigs } = useMethodConfigStore.getState();
      const errors: StartError[] = [];
      const add = (step: number, message: string) =>
        errors.push({ step, message });

      if (capital.current < 30) {
        add(SETUP_STEPS.capital, "Le capital de départ doit être d'au moins 30€");
      }
      if (timer.duration <= 0) {
        add(SETUP_STEPS.capital, "Le temps de jeu doit être positif");
      }
      if (limits.maxLoss <= 0 || limits.maxLoss > 100) {
        add(SETUP_STEPS.capital, "La perte maximale doit être comprise entre 0 et 100 %");
      }
      if (limits.targetProfit <= 0) {
        add(SETUP_STEPS.capital, "L'objectif de gain doit être positif");
      }

      const selected = methods.filter((m) => pendingMethods.includes(m.id));
      const unconfigured = selected.filter(
        (m) => !methodConfigs[m.id]?.isConfigured
      );
      if (selected.length === 0) {
        add(SETUP_STEPS.session, "Choisissez au moins une méthode");
      } else if (!selected.some((m) => m.ready)) {
        add(
          SETUP_STEPS.session,
          `Pas encore programmé : ${selected.map((m) => m.name).join(", ")}`
        );
      } else if (unconfigured.length > 0) {
        errors.push({
          step: SETUP_STEPS.session,
          message: `Les méthodes suivantes ne sont pas configurées : ${unconfigured
            .map((m) => m.name)
            .join(", ")}`,
          unconfigured: true,
        });
      }

      return errors;
    },

    setSetupStep: (step) => set({ setupStep: step }),
    showError: (message) => set({ validationErrors: [message] }),
    clearValidationErrors: () => set({ validationErrors: [] }),
    clearNotice: () => set({ notice: null }),
  })
);
