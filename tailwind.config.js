/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        // Écrans peu hauts : espacements réduits pour tout voir sans défiler
        court: { raw: '(max-height: 880px)' },
        // Fenêtre assez large pour deux colonnes ; en dessous, les blocs s'empilent
        large: '1100px',
      },
      colors: {
        'roulette-navy': '#1a1f3c',
        'roulette-gold': '#ffd700',
        'roulette-roi': '#191e28',
        'roulette-green': '#14532d',
        'roulette-red': '#7f1d1d',
        'roulette-black': '#0f172a',
        'roulette-text-green': '#14532d',
        // Jetons : du rouge (1 numéro couvert) au vert (18 numéros)
        'jeton-plein': '#c81e1e',
        'jeton-cheval': '#ff5a1f',
        'jeton-transversale': '#ff9f0a',
        'jeton-carre': '#ffb655',
        'jeton-sixain': '#fde047',
        'jeton-douzaine': '#00ffff',
        'jeton-colonne': '#00ffff',
        'jeton-simple': '#16a34a',
      },
      gridTemplateColumns: {
        // 0/00 + 12 colonnes de numéros + C1/C2/C3
        '14': 'repeat(14, minmax(0, 1fr))',
      },
      gap: {
        // Écart entre les cases du tapis, proportionnel à sa largeur
        tapis: 'clamp(1px, 0.45cqw, 4px)',
      },
      zIndex: {
        '60': '60',
      },
    },
  },
  plugins: [
    require('tailwind-scrollbar'),
    require('@tailwindcss/forms'),
  ],
}

