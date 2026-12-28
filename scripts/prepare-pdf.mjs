import { cp, mkdir, readFile } from 'node:fs/promises'

// Serve matching PDF.js modules on demand, outside the main single-file bundle.
const root = 'node_modules/pdfjs-dist'
const { version } = JSON.parse(await readFile(root + '/package.json', 'utf8'))
const target = 'public/pdfjs/' + version
await mkdir(target, { recursive: true })
for (const resource of ['cmaps', 'standard_fonts', 'wasm', 'iccs', 'LICENSE']) {
  await cp(root + '/' + resource, target + '/' + resource, { recursive: true })
}
for (const name of ['pdf', 'pdf.worker']) {
  await cp(root + '/legacy/build/' + name + '.min.mjs', target + '/' + name + '.js')
}
