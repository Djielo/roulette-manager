// src/store/useMethodConfigStore.ts
import { create } from 'zustand';
import { MethodConfig } from '../types/methodsTypes';

export interface StoreState {
  methodConfigs: Record<string, MethodConfig>;
}

export interface StoreActions {
  updateMethodConfig: (methodId: string, config: Partial<MethodConfig>) => void;
  getMethodConfig: (methodId: string) => MethodConfig;
}

const DEFAULT_METHOD_CONFIG: MethodConfig = {
  betUnit: 0.2,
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
  isConfigured: false,
};

export const useMethodConfigStore = create<StoreState & StoreActions>((set, get) => ({
  methodConfigs: {},

  updateMethodConfig: (methodId, config) => {
    const currentConfig = get().methodConfigs[methodId] || DEFAULT_METHOD_CONFIG;
    const newConfig = {
      ...currentConfig,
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
    return { ...DEFAULT_METHOD_CONFIG, ...get().methodConfigs[methodId] };
  },
}));

// Au démarrage, charger les configs depuis localStorage
const savedConfigs = localStorage.getItem('methodConfigs');
if (savedConfigs) {
  useMethodConfigStore.setState({
    methodConfigs: JSON.parse(savedConfigs),
  });
}