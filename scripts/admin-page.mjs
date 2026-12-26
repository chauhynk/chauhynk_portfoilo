import { mkdir, copyFile } from 'node:fs/promises'

// GitHub Pages serves directories directly and has no SPA rewrite rules.
await mkdir('dist/admin', { recursive: true })
await copyFile('dist/index.html', 'dist/admin/index.html')
await copyFile('node_modules/@fontsource-variable/noto-sans-kr/LICENSE', 'dist/Noto-Sans-KR-License.txt')
