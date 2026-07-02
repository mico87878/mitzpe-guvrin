import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  // נתיב יחסי כדי שהאתר יעבוד גם תחת subpath של GitHub Pages
  // (למשל username.github.io/mitzpe-guvrin-simulator/) בלי לדעת מראש את שם ה-repo.
  base: './',
  plugins: [react()],
})
