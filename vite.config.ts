import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  base: './', // Chemins relatifs, pour fonctionner aussi sur GitHub Pages
  plugins: [react()],
})
