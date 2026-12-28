import { version } from 'pdfjs-dist/package.json'

export async function openPdf(source: File | string) {
  const base = new URL('/pdfjs/' + version + '/', location.origin).href
  const pdf: typeof import('pdfjs-dist') = await import(/* @vite-ignore */ base + 'pdf.js')
  pdf.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.js'
  return pdf.getDocument({
    ...(typeof source === 'string' ? { url: source } : { data: await source.arrayBuffer() }),
    // Bound decoded photo memory on long boards without changing the original PDF.
    canvasMaxAreaInBytes: (window.innerWidth <= 640 ? 6 : 16) * 1024 * 1024,
    cMapUrl: base + 'cmaps/', cMapPacked: true,
    standardFontDataUrl: base + 'standard_fonts/',
    wasmUrl: base + 'wasm/', iccUrl: base + 'iccs/',
  })
}

export async function checkPdf(file: File) {
  const task = await openPdf(file)
  try {
    const doc = await task.promise
    await doc.getPage(1)
  } finally {
    await task.destroy()
  }
}
