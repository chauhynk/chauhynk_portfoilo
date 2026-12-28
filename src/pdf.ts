import { previewSize } from './pdfPreview'
import { version } from 'pdfjs-dist/package.json'

const base = location.origin + '/pdfjs/' + version + '/'

export async function loadPdfLibrary() {
  const pdf: typeof import('pdfjs-dist') = await import(/* @vite-ignore */ base + 'pdf.js')
  pdf.GlobalWorkerOptions.workerSrc = base + 'pdf.worker.js'
  return pdf
}

export async function openPdf(source: File | string) {
  const pdf = await loadPdfLibrary()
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

export async function renderPreview(source: File | string) {
  const task = await openPdf(source)
  const canvas = document.createElement('canvas')
  try {
    const doc = await task.promise
    const page = await doc.getPage(1)
    const { width, height } = page.getViewport({ scale: 1 })
    const size = previewSize(width, height)
    canvas.width = size.width
    canvas.height = size.height
    await page.render({ canvas, viewport: page.getViewport({ scale: size.scale }) }).promise
    const encode = (type: string) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, .84))
    let blob = await encode('image/webp')
    // Safari can fall back to a much larger PNG for unsupported encoders.
    if (blob?.type !== 'image/webp') blob = await encode('image/jpeg')
    if (!blob || blob.size > 20 * 1024 * 1024) throw new Error('Cannot encode preview')
    const file = new File([blob], 'PDF preview', { type: blob.type })
    return { file, ratio: width / height }
  } finally {
    canvas.width = canvas.height = 0
    await task.destroy()
  }
}
