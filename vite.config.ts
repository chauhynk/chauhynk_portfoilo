import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // Keep offline exports self-contained. Pages should fetch fonts and demo images only when used.
    viteSingleFile({
      overrideConfig: mode === 'pages' ? {
        base: '/',
        build: { assetsInlineLimit: file => !/\.(woff2|webp)$/.test(file), cssCodeSplit: false },
      } : {},
    }),
    !existsSync('src/fonts/ABCAreal.woff2') && {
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
