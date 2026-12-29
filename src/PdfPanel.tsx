import { useEffect, useRef, useState } from 'react'
import { PdfBook } from './PdfBook'
import type { PDFDocumentProxy, PDFDocumentLoadingTask, PDFPageProxy, RenderTask } from 'pdfjs-dist'
import { openPdf } from './pdf'
import type { PdfPreview } from './pdfPreview'

type Props = { book?: boolean, src: string, title: string, preview?: PdfPreview, cover?: string, gap: number }

export function PdfPanel({ src, title, preview, cover, gap, book }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const [bookDoc, setBookDoc] = useState<PDFDocumentProxy>()
  const [pages, setPages] = useState<PDFPageProxy[]>([])
  const [width, setWidth] = useState(0)
  const [near, setNear] = useState(false)
  const [failed, setFailed] = useState(false)
  const [previewState, setPreviewState] = useState<'pending' | 'ready' | 'failed'>('pending')
  const [retry, setRetry] = useState(false)
  const [startPdf, setStartPdf] = useState(false)

  useEffect(() => {
    const node = panel.current!
    function resize() {
      setWidth(Math.min(4096, Math.round(node.clientWidth * window.devicePixelRatio)))
    }
    // Defer the PDF itself, including its worker, until this panel is in reach.
    const proximity = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNear(true)
        proximity.disconnect()
      }
    }, { root: node.closest('.project-gallery'), rootMargin: '480px 0px' })
    proximity.observe(node)
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    window.addEventListener('resize', resize)
    return () => {
      proximity.disconnect()
      observer.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => {
    if (!near || startPdf) return
    if (!preview || previewState === 'failed') {
      setStartPdf(true)
      return
    }

    // Let the browser paint the preview before parsing PDF.js and starting a worker.
    // A stalled image request must never prevent the original from opening.
    if (previewState !== 'ready') {
      const timeout = window.setTimeout(() => setStartPdf(true), 3500)
      return () => clearTimeout(timeout)
    }
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setStartPdf(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [near, startPdf, previewState, preview?.image])

  useEffect(() => {
    if (!startPdf) return
    let closed = false
    let task: PDFDocumentLoadingTask | undefined
    async function load() {
      task = await openPdf(src)
      if (closed) return task.destroy()
      const doc = await task.promise
      const first = await doc.getPage(1)
      if (closed) return
      setPages([first])
      if (book && doc.numPages > 1) {
        setBookDoc(doc)
      } else if (doc.numPages > 1) {
        const rest = await Promise.all(Array.from({ length: doc.numPages - 1 }, (_, i) => doc.getPage(i + 2)))
        if (!closed) setPages([first, ...rest])
      }
    }
    load().catch(() => { if (!closed) setFailed(true) })
    return () => {
      closed = true
      void task?.destroy()
    }
  }, [src, startPdf, book])

  const ratio = preview?.ratio ?? 1
  let previewSrc = preview?.image
  if (previewSrc && retry) {
    const retryUrl = new URL(previewSrc, location.href)
    retryUrl.searchParams.set('retry', '1')
    previewSrc = retryUrl.href
  }
  const placeholder = <>
    {cover && <img className="pdf-cover" src={cover} alt="" fetchPriority={preview ? 'low' : 'high'}/>}
    {previewSrc && previewState !== 'failed' && <img className="pdf-preview"
      src={previewSrc} alt="" loading={cover || near ? 'eager' : 'lazy'}
      fetchPriority={cover || near ? 'high' : 'auto'}
      onLoad={e => {
        void e.currentTarget.decode().then(() => setPreviewState('ready'), () => setPreviewState('failed'))
      }}
      onError={() => retry ? setPreviewState('failed') : setRetry(true)}/>}
  </>
  const first = pages[0]?.getViewport({ scale: 1 })
  const showBook = book && (!first || bookDoc)
  return <div ref={panel} className="pdf-panel" style={{ marginTop: gap }} role="group" aria-label={title + ' PDF'}>
    {showBook ? <PdfBook doc={bookDoc} ratio={first ? first.width / first.height : preview?.ratio ?? .72}
      title={title} fail={setFailed}>{placeholder}</PdfBook> : <>
      <div className="pdf-first" style={pages.length && width ? undefined : { aspectRatio: ratio }}>
        {placeholder}
        {!!width && pages[0] && <PdfPage page={pages[0]} width={width} fail={setFailed}/>}
      </div>
      {!!width && pages.slice(1).map(page => <PdfPage key={page.pageNumber} page={page} width={width} fail={setFailed}/>)}
    </>}
    {failed && <a href={src} target="_blank" rel="noopener noreferrer">PDF 원본 열기 ↗</a>}
  </div>
}

// A tall Figma board can exceed browser canvas limits even on a single PDF page.
// Reserve its full height, but only keep nearby strips in graphics memory.
function PdfPage({ page, width, fail }: { page: PDFPageProxy, width: number, fail: (failed: boolean) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const base = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: width / base.width })
  const height = Math.ceil(viewport.height)
  const stripHeight = Math.min(2048, Math.floor(4194304 / width))

  useEffect(() => {
    const node = container.current!
    const active = new Map<Element, RenderTask>()
    function release(strip: Element) {
      active.get(strip)?.cancel()
      active.delete(strip)
      const canvas = strip.querySelector('canvas')
      if (canvas) {
        canvas.width = canvas.height = 0
        canvas.remove()
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          release(target)
          continue
        }
        if (active.has(target)) continue
        const y = Number(target.getAttribute('data-offset'))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = Math.min(stripHeight, height - y)
        canvas.style.visibility = 'hidden'
        target.append(canvas)
        const task = page.render({ canvas, viewport, transform: [1, 0, 0, 1, 0, -y] })
        active.set(target, task)
        task.promise.then(() => {
          canvas.style.visibility = 'visible'
        }, () => { if (active.get(target) === task) fail(true) })
      }
    }, { root: node.closest('.project-gallery'), rootMargin: '900px 0px' })
    for (const strip of node.children) observer.observe(strip)
    return () => {
      observer.disconnect()
      observer.takeRecords()
      active.forEach((_, strip) => release(strip))
    }
  }, [page, width, fail])

  return <div ref={container} role="img" aria-label={'Page ' + page.pageNumber}>
    {Array.from({ length: Math.ceil(height / stripHeight) }, (_, i) => {
      const y = i * stripHeight
      return <div key={y} data-offset={y} style={{ aspectRatio: width + ' / ' + Math.min(stripHeight, height - y) }}/>
    })}
  </div>
}
