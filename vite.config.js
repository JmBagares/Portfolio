import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    // Used by the footer, so the pre-rendered page and the browser start
    // from the same year.
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
})
