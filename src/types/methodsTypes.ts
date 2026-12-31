export type MethodType = 'ChasseNumbers' | 'SDC' | 'SixainThirds';

export interface Method {
  id: string;
  name: string;
  ready: boolean; // false tant que la méthode n'est pas programmée
}

export interface MethodConfig {
  betUnit: number;
  riskLevel?: 'low' | 'medium' | 'high';
  progressionType?: 'classic' | 'progressive';
  // Les configurations spécifiques à chaque méthode seront étendues à partir de cette interface
}