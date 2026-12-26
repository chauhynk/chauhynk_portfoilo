import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    viteSingleFile(),
    // Keep the licensed font out of public builds and support fresh clones.
    (mode === 'pages' || !existsSync('src/fonts/ABCAreal.woff2')) && {
      name: 'local-font-fallback',
      enforce: 'pre',
      transform(css, id) {
        if (id.endsWith('/src/style.css')) {
          return css.replace("url('./fonts/ABCAreal.woff2') format('woff2'),", '')
        }
      },
    },
  ],
}))
