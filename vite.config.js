import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readPerformanceProfile } from './src/performance/profile.js'

// Writes data-performance on <html> before the first paint, so the CSS can
// tell the full profile from the lite one without waiting for React. The
// script is generated from the same function the provider runs, so the two
// cannot drift apart.
function performanceProfileScript() {
  const script = `try{document.documentElement.dataset.performance=(${readPerformanceProfile.toString()})().isConstrained?'lite':'full'}catch(e){}`
  const charsetMeta = /<meta\s+charset=[^>]*>/i

  return {
    name: 'performance-profile-script',
    transformIndexHtml(html) {
      // Placed straight after the charset declaration, which has to stay
      // within the first 1024 bytes of the page.
      if (charsetMeta.test(html)) {
        return html.replace(charsetMeta, (meta) => `${meta}\n    <script>${script}</script>`)
      }

      return [{ tag: 'script', injectTo: 'head-prepend', children: script }]
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), performanceProfileScript()],
  define: {
    // Used by the footer, so the pre-rendered page and the browser start
    // from the same year.
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
})
