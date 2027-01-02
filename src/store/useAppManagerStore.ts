import { create } from "zustand";
import { useChasseStore } from "./useChasseStore";
import { useCommonMethodsStore } from "./useCommonMethodsStore";
import { useMethodConfigStore } from "./useMethodConfigStore";
import { useMethodManagerStore } from "./useMethodManagerStore";
import { getWaitSeconds, useSettingsStore } from "./useSettingsStore";
import { getEngine } from "../methods";
import { formatEuros, round } from "../utils/rouletteUtils";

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
  endsAt: number; // Heure de fin de la session en cours
}

export interface GameLimits {
  maxLoss: number;
  targetProfit: number;
}

export type StopReason =
  | "user"
  | "overtime"
  | "maxLoss"
  | "targetProfit"
  | "capital"
  | "methodsDone"
  | "reset";

export interface SessionState {
  isActive: boolean;
  stoppedBy: StopReason | null;
  lastSessionEndTime: number | null;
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
}

export interface StoreState {
  capital: Capital;
  timer: TimerState;
  limits: GameLimits;
  session: SessionState;
  hasStarted: boolean; // Une session a déjà été lancée avec ces réglages
  sessionLocked: boolean;
  isPlaying: boolean;
  pausedAt: number | null; // Heure du début de la pause en cours
  pauseLeft: number; // Pause encore disponible, hors pause en cours (ms)
  pauseRemaining: number; // Affichage du décompte de la pause (secondes)
  // Temps écoulé : on demande s'il faut continuer, puis on avertit une fois de
  // la fin toute proche. « closed » : le casino a l'air fermé au gain.
  timeUpOpen: "ask" | "warning" | "closed" | null;
  overtimeWarned: boolean;
  riskyStake: number | null; // Mises à confirmer : elles dépassent la perte max
  overtimeRemaining: number; // Temps supplémentaire restant (secondes)
  timeUpMuted: boolean; // Ne plus le demander pendant cette session
  closedMuted: boolean; // Pareil pour l'alerte « casino fermé au gain »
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
  runTimer: () => void;
  resumeSession: () => void;
  pause: () => void;
  endPause: () => void;
  askTimeUp: () => boolean;
  askClosed: () => boolean;
  continueSession: (mute: boolean) => void;
  stopSession: (reason: StopReason) => void;
  checkLimits: () => boolean;
  askRisk: (stake: number) => boolean;
  acceptRisk: () => void;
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

const DEFAULT_TIMER: TimerState = { duration: 20, remaining: 20 * 60, endsAt: 0 };

const DEFAULT_LIMITS: GameLimits = { maxLoss: 10, targetProfit: 5 };

const DEFAULT_SESSION: SessionState = {
  isActive: false,
  stoppedBy: null,
  lastSessionEndTime: null,
};

const STOP_MESSAGES: Record<StopReason, string> = {
  user: "Session arrêtée.",
  overtime: "Session terminée : les 10 minutes supplémentaires sont écoulées.",
  maxLoss: "Session terminée : la perte maximale est atteinte.",
  targetProfit: "Session terminée : l'objectif de gain est atteint.",
  capital: "Session terminée : capital insuffisant pour la mise suivante.",
  methodsDone: "Session terminée : toutes les méthodes ont été jouées.",
  reset: "Session arrêtée.",
};

// Temps de pause autorisé au total dans une session
const MAX_PAUSE = 10 * 60000;

// Une fois le temps écoulé, la session s'arrête d'elle-même après ce délai
const MAX_OVERTIME = 10 * 60000;
const OVERTIME_WARNING = 5 * 60000; // Avertissement avant cet arrêt

// Un seul chronomètre à la fois pour toute l'application
let timerId: ReturnType<typeof setInterval> | undefined;

export const useAppManagerStore = create<StoreState & StoreActions>(
  (set, get) => ({
    capital: DEFAULT_CAPITAL,
    timer: DEFAULT_TIMER,
    limits: DEFAULT_LIMITS,
    session: DEFAULT_SESSION,
    hasStarted: false,
    sessionLocked: false,
    isPlaying: false,
    pausedAt: null,
    pauseLeft: MAX_PAUSE,
    pauseRemaining: MAX_PAUSE / 1000,
    timeUpOpen: null,
    overtimeWarned: false,
    riskyStake: null,
    overtimeRemaining: MAX_OVERTIME / 1000,
    timeUpMuted: false,
    closedMuted: false,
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
      set({ timer: { duration: value, remaining: value * 60, endsAt: 0 } });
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

      // Il manque un réglage : on ouvre la préparation à la bonne étape
      const [error] = get().getStartErrors();
      if (error) {
        get().setSetupStep(error.step);
        return;
      }

      // Délai de sécurité entre deux sessions : le décompte est affiché à l'écran
      if (getWaitSeconds(session.lastSessionEndTime) > 0) return;

      // La nouvelle session part du capital actuel
      get().setCapital("initial", capital.current);
      useCommonMethodsStore.getState().resetSession();
      set({
        isPlaying: true,
        sessionLocked: true,
        notice: null,
        setupStep: null,
        validationErrors: [],
        hasStarted: true,
        pauseLeft: MAX_PAUSE,
        pauseRemaining: MAX_PAUSE / 1000,
        timeUpOpen: null,
        overtimeWarned: false,
        riskyStake: null,
        overtimeRemaining: MAX_OVERTIME / 1000,
        timeUpMuted: false,
        closedMuted: false,
        timer: {
          ...timer,
          remaining: timer.duration * 60,
          endsAt: Date.now() + timer.duration * 60000,
        },
        session: { ...DEFAULT_SESSION, isActive: true },
      });

      get().runTimer();
      useMethodManagerStore.getState().startSession();
    },

    // Chronomètre calé sur l'heure de fin, même après une coupure
    runTimer: () => {
      clearInterval(timerId);
      timerId = setInterval(() => {
        const { pausedAt, pauseLeft } = get();
        if (pausedAt) {
          const left = pauseLeft - (Date.now() - pausedAt);
          if (left <= 0) get().endPause();
          else set({ pauseRemaining: Math.ceil(left / 1000) });
          return;
        }
        const { timer, overtimeWarned } = get();
        const secondsUntil = (time: number) =>
          Math.max(0, Math.ceil((time - Date.now()) / 1000));
        const remaining = secondsUntil(timer.endsAt);
        const overtimeRemaining = Math.min(
          MAX_OVERTIME / 1000,
          secondsUntil(timer.endsAt + MAX_OVERTIME)
        );
        set({ timer: { ...timer, remaining }, overtimeRemaining });
        if (remaining > 0) return;

        // Des mises sont posées : on attend le prochain numéro pour intervenir
        const { running, isCatchingUp } = useMethodManagerStore.getState();
        const hasBets = running.some((game) => game.bets.length > 0);
        if (hasBets || isCatchingUp) return;
        const isNewStep =
          timer.remaining > 0 || // Le temps vient de s'écouler
          overtimeRemaining === 0 ||
          (!overtimeWarned && overtimeRemaining <= OVERTIME_WARNING / 1000);
        if (isNewStep) get().askTimeUp();
      }, 1000);
    },

    // Temps écoulé : demande s'il faut continuer, avant de poser de nouvelles
    // mises. Renvoie true s'il ne faut pas miser : fenêtre affichée ou session
    // arrêtée.
    askTimeUp: () => {
      const { isPlaying, pausedAt, timer, timeUpMuted, overtimeWarned } = get();
      const overtime = (pausedAt ?? Date.now()) - timer.endsAt;
      if (!isPlaying || overtime < 0) return false;

      if (overtime >= MAX_OVERTIME) {
        get().stopSession("overtime");
        return true;
      }
      // L'avertissement s'affiche même si la question a été masquée
      if (!overtimeWarned && overtime >= MAX_OVERTIME - OVERTIME_WARNING) {
        set({ timeUpOpen: "warning", overtimeWarned: true });
        return true;
      }
      if (timeUpMuted) return false;
      if (!get().timeUpOpen) set({ timeUpOpen: "ask" });
      return true;
    },

    // On joue depuis un moment et on reste autour de 0 : le casino a l'air fermé
    // au gain. Demandé avant de poser de nouvelles mises ; renvoie true si la
    // fenêtre est affichée.
    askClosed: () => {
      const { isPlaying, pausedAt, timer, capital, limits, closedMuted } = get();
      const { closedTime, closedLoss } = useSettingsStore.getState();
      const left = (timer.endsAt - (pausedAt ?? Date.now())) / 60000;
      const isTooSoon = timer.duration - left < (timer.duration * closedTime) / 100;
      if (!isPlaying || closedMuted || isTooSoon || left <= 0) return false;

      const hasPlayed =
        useMethodManagerStore.getState().running.some((g) => g.playedTours > 0) ||
        Object.keys(useCommonMethodsStore.getState().sessionStats).length > 0;
      // Au-delà de la moitié de l'objectif, on est bien parti pour l'atteindre
      const evolution = Number(capital.evolution.percentage.toFixed(6));
      const isNearZero =
        evolution >= -closedLoss && evolution < limits.targetProfit / 2;
      if (!hasPlayed || !isNearZero) return false;
      set({ timeUpOpen: "closed" });
      return true;
    },

    continueSession: (mute) => {
      const { timeUpOpen, timeUpMuted, closedMuted } = get();
      const isClosed = timeUpOpen === "closed";
      set({
        timeUpOpen: null,
        timeUpMuted: timeUpMuted || (mute && !isClosed),
        closedMuted: closedMuted || (mute && isClosed),
      });
      useMethodManagerStore.getState().putBets();
    },

    // Pause : le temps s'arrête, et l'heure de fin est repoussée d'autant
    pause: () => {
      const { isPlaying, pausedAt, pauseLeft } = get();
      if (!isPlaying || pausedAt || pauseLeft <= 0) return;
      set({ pausedAt: Date.now() });
    },

    endPause: () => {
      const { pausedAt, pauseLeft, timer } = get();
      if (!pausedAt) return;
      const used = Math.min(Date.now() - pausedAt, pauseLeft);
      const left = pauseLeft - used;
      set({
        pausedAt: null,
        pauseLeft: left,
        pauseRemaining: Math.ceil(left / 1000),
        notice:
          left > 0
            ? null
            : "Les 10 minutes de pause sont écoulées : le temps de la session repart.",
        timer: { ...timer, endsAt: timer.endsAt + used },
      });
    },

    // À l'ouverture de la page : reprend la session si elle n'est pas finie
    resumeSession: () => {
      const { isPlaying, pausedAt, timeUpOpen, riskyStake } = get();
      set({ validationErrors: [], notice: null });
      get().setSetupStep(isPlaying ? null : SETUP_STEPS.capital);
      if (!isPlaying) return;
      if (pausedAt) {
        get().runTimer(); // Toujours en pause, dans la limite autorisée
        return;
      }
      get().runTimer();
      if (timeUpOpen || riskyStake !== null) return;
      // Le temps s'est écoulé page fermée : on demande avant de rejouer
      const { isCatchingUp, takeBetsBack } = useMethodManagerStore.getState();
      if (!isCatchingUp && get().askTimeUp()) {
        takeBetsBack();
        return;
      }
      set({
        notice:
          "Session reprise. Si des numéros sont sortis entre-temps, cliquez sur « Numéros manqués ».",
      });
    },

    stopSession: (reason) => {
      if (!get().isPlaying) return;
      clearInterval(timerId);

      useMethodManagerStore.getState().finishGames();

      // Déverrouiller : réglages modifiables et nouvelle session possible
      set({
        isPlaying: false,
        pausedAt: null,
        sessionLocked: false,
        timeUpOpen: null,
        riskyStake: null,
        notice: STOP_MESSAGES[reason],
        session: {
          ...get().session,
          isActive: false,
          stoppedBy: reason,
          lastSessionEndTime: Date.now(),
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

    // Si ces mises étaient toutes perdues, la perte max serait-elle dépassée ?
    // Dans ce cas, on prévient avant de les poser. Renvoie true si la fenêtre
    // est affichée.
    askRisk: (stake) => {
      const { capital, limits } = get();
      const lowest = capital.initial * (1 - limits.maxLoss / 100);
      if (round(capital.current - stake) >= round(lowest)) return false;
      set({ riskyStake: stake });
      return true;
    },

    acceptRisk: () => {
      set({ riskyStake: null });
      useMethodManagerStore.getState().putBets(true);
    },

    // Efface ce qui concerne la session ; capital et réglages ne bougent pas
    reset: () => {
      get().stopSession("reset");
      set({ notice: null, validationErrors: [] });
      useCommonMethodsStore.getState().resetSession();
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
        add(SETUP_STEPS.capital, `Le capital de départ doit être d'au moins ${formatEuros(30)}`);
      }
      if (timer.duration <= 0) {
        add(SETUP_STEPS.capital, "Le temps de jeu doit être positif");
      }
      if (limits.maxLoss <= 0 || limits.maxLoss > 100) {
        add(SETUP_STEPS.capital, "La perte maximale doit être comprise entre 0 et 100\u202f%");
      }
      if (limits.targetProfit <= 0) {
        add(SETUP_STEPS.capital, "L'objectif de gain doit être positif");
      }

      const selected = methods.filter((m) => pendingMethods.includes(m.id));
      const blocked = useSettingsStore.getState().doubleZero
        ? selected.filter((m) => getEngine(m.id).isEuropeanOnly)
        : [];
      const unconfigured = selected.filter(
        (m) => !methodConfigs[m.id]?.isConfigured
      );
      if (selected.length === 0) {
        add(SETUP_STEPS.session, "Choisissez au moins une méthode");
      } else if (blocked.length > 0) {
        add(
          SETUP_STEPS.session,
          `À décocher, ou passez sur la table européenne : ${blocked
            .map((m) => m.name)
            .join(", ")}`
        );
      } else if (unconfigured.length > 0) {
        add(
          SETUP_STEPS.session,
          `À configurer avec ⚙️ : ${unconfigured.map((m) => m.name).join(", ")}`
        );
      }

      return errors;
    },

    setSetupStep: (step) => {
      // On prépare la prochaine session : elle part du capital actuel
      if (step !== null) get().setCapital("initial", get().capital.current);
      set({ setupStep: step });
    },
    showError: (message) => set({ validationErrors: [message] }),
    clearValidationErrors: () => set({ validationErrors: [] }),
    clearNotice: () => set({ notice: null }),
  })
);
