export type MethodType = 'ChasseNumbers' | 'SDC' | 'SixainThirds';

export interface Method {
  id: string;
  name: string;
}

export type Martingale = 'progressive' | 'classique' | 'dalembert';
export type RiskLevel = 'bas' | 'moyen' | 'haut';

export interface MethodConfig {
  betUnit: number;
  maxSixains: number; // SDC : sixains joués en même temps
  martingale: Martingale; // Tiers sur Sixains
  risk: RiskLevel; // Tiers sur Sixains
  isConfigured: boolean;
}
