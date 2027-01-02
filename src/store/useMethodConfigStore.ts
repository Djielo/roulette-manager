// src/store/useMethodConfigStore.ts
import { create } from 'zustand';
import { MethodConfig } from '../types/methodsTypes';
import { round } from '../utils/rouletteUtils';

export interface StoreState {
  methodConfigs: Record<string, MethodConfig>;
}

export interface StoreActions {
  updateMethodConfig: (methodId: string, config: Partial<MethodConfig>) => void;
  getMethodConfig: (methodId: string) => MethodConfig;
}

const DEFAULT_METHOD_CONFIG: MethodConfig = {
  betUnit: 0.1,
  maxSixains: 3,
  martingale: 'progressive',
  risk: 'bas',
  videoProgression: true,
  yantraBets: 'pleins',
  yantraGrid: 3,
  yantraTours: 5,
  isGainBased: false,
  minGain: 10,
  robyGap: 'moyen',
  robyRecovery: 'profit',
  onebotGames: 'both',
  isOnebotToProfit: false,
  claptonGames: 'places',
  neuveineGames: 'both',
  isConfigured: false,
};

// Ce qui change par rapport à ces réglages pour une méthode
const DEFAULTS_BY_METHOD: Record<string, Partial<MethodConfig>> = {
  chevaux: { minGain: 20 },
  booster: { minGain: 30 },
  onebot: { isGainBased: true, risk: 'moyen' },
  clapton: { isGainBased: true, risk: 'moyen' },
  neuveine: { isGainBased: true, risk: 'moyen' },
  mutual: { isGainBased: true, risk: 'bas' },
};

const getDefaultConfig = (methodId: string): MethodConfig => ({
  ...DEFAULT_METHOD_CONFIG,
  ...DEFAULTS_BY_METHOD[methodId],
});

export const useMethodConfigStore = create<StoreState & StoreActions>((set, get) => ({
  methodConfigs: {},

  updateMethodConfig: (methodId, config) => {
    const newConfig = {
      ...get().getMethodConfig(methodId),
      ...config,
      isConfigured: true,
    };

    set((state) => ({
      methodConfigs: {
        ...state.methodConfigs,
        [methodId]: newConfig,
      },
    }));

    localStorage.setItem('methodConfigs', JSON.stringify({
      ...get().methodConfigs,
      [methodId]: newConfig,
    }));
  },

  getMethodConfig: (methodId) => {
    return { ...getDefaultConfig(methodId), ...get().methodConfigs[methodId] };
  },
}));

// Gain minimum d'une partie, en euros
export const getMinGain = (methodId: string): number => {
  const { minGain, betUnit } = useMethodConfigStore
    .getState()
    .getMethodConfig(methodId);
  return round(minGain * betUnit);
};

// Au démarrage, charger les configs depuis localStorage
const savedConfigs = localStorage.getItem('methodConfigs');
if (savedConfigs) {
  const methodConfigs: Record<string, MethodConfig> = JSON.parse(savedConfigs);
  // Enregistrées avant que leur gain minimum soit réglable : valeur d'origine
  ['chevaux', 'booster'].forEach((id) => {
    const config = methodConfigs[id];
    if (config && !config.onebotGames) {
      config.minGain = getDefaultConfig(id).minGain;
    }
  });
  useMethodConfigStore.setState({ methodConfigs });
}