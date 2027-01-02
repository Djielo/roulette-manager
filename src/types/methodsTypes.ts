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
export type OnebotGames = 'both' | 'numbers' | 'stakes';
export type ClaptonGames = 'places' | 'numbers' | 'both';
export type NeuveineGames = 'both' | 'doubles' | 'transversales';

export interface MethodConfig {
  betUnit: number;
  maxSixains: number; // SDC : sixains joués en même temps
  martingale: Martingale; // Tiers sur Sixains et sur Chevaux
  risk: RiskLevel; // Tiers sur Sixains, sur Chevaux, et mises selon le gain voulu
  videoProgression: boolean; // Tiers sur Chevaux : une pièce de plus par palier
  yantraBets: YantraBets; // Yantra : ce qu'on mise sur chaque numéro trouvé
  yantraGrid: number; // Yantra : grille 1 à 3
  yantraTours: number; // Yantra : tours joués au maximum par partie
  isGainBased: boolean; // Mises calculées selon le gain minimum voulu
  minGain: number; // Gain minimum par partie, en pièces (sauf Chasse et Yantra)
  robyGap: RobyGap; // Roby : écart à atteindre pour jouer un numéro
  robyRecovery: RobyRecovery; // Roby : durée de l'étape douzaine et colonne
  onebotGames: OnebotGames; // Onebot : ce qu'on joue
  isOnebotToProfit: boolean; // Onebot : numéro joué jusqu'au bénéfice, sinon 7 tours
  claptonGames: ClaptonGames; // Clapton : ce qu'on joue
  neuveineGames: NeuveineGames; // Neuveine Doublons : ce qu'on joue
  isConfigured: boolean;
}
