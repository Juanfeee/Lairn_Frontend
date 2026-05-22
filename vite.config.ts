// Configuración de Vite (bundler de desarrollo y producción).
// Plugins: React (JSX/refresh) + Tailwind CSS v4 (procesado de estilos).
// Alias: @/ apunta a ./src/ para imports limpios.

import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
