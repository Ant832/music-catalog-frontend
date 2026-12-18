import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use "/" in local dev so http://localhost:5173 works seamlessly, and default to
// "/music-catalog-frontend/" for GitHub Pages builds (overridable via VITE_BASE_PATH).
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? (process.env.VITE_BASE_PATH ?? '/music-catalog-frontend/') : '/',
}));
