export type MethodType = 'ChasseNumbers' | 'SDC' | 'SixainThirds';

export interface Method {
  id: string;
  name: string;
}

export type Martingale = 'progressive' | 'classique' | 'dalembert';
export type RiskLevel = 'bas' | 'moyen' | 'haut';

export type YantraBets = 'pleins' | 'carres' | 'both';
export type RobyGap = 'mini' | 'moyen' | 'maxi';
export type RobyRecovery = 'profit' | 'tours' | 'none';

export interface MethodConfig {
  betUnit: number;
  maxSixains: number; // SDC : sixains joués en même temps
  martingale: Martingale; // Tiers sur Sixains et sur Chevaux
  risk: RiskLevel; // Tiers sur Sixains et sur Chevaux
  videoProgression: boolean; // Tiers sur Chevaux : une pièce de plus par palier
  yantraBets: YantraBets; // Yantra : ce qu'on mise sur chaque numéro trouvé
  yantraGrid: number; // Yantra : grille 1 à 3
  yantraTours: number; // Yantra : tours joués au maximum par partie
  isGainBased: boolean; // Suiveuse : mises calculées pour un gain minimum
  minGain: number; // Suiveuse et Roby : gain minimum par partie, en pièces
  robyGap: RobyGap; // Roby : écart à atteindre pour jouer un numéro
  robyRecovery: RobyRecovery; // Roby : durée de l'étape douzaine et colonne
  isConfigured: boolean;
}
