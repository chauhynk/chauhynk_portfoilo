import { useEffect, useRef, useState } from 'react'
import type { PDFDocumentLoadingTask, PDFPageProxy, RenderTask } from 'pdfjs-dist'
import { openPdf } from './pdf'

export function PdfPanel({ src, title }: { src: string, title: string }) {
  const panel = useRef<HTMLDivElement>(null)
  const [pages, setPages] = useState<PDFPageProxy[]>([])
  const [width, setWidth] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const node = panel.current!
    function resize() {
      setWidth(Math.min(4096, Math.round(node.clientWidth * window.devicePixelRatio)))
    }
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    window.addEventListener('resize', resize)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [])

  useEffect(() => {
    let closed = false
    let task: PDFDocumentLoadingTask | undefined
    async function load() {
      task = await openPdf(src)
      if (closed) return task.destroy()
      const doc = await task.promise
      const list = await Promise.all(Array.from({ length: doc.numPages }, (_, i) => doc.getPage(i + 1)))
      if (!closed) setPages(list)
    }
    load().catch(() => { if (!closed) setFailed(true) })
    return () => {
      closed = true
      void task?.destroy()
    }
  }, [src])

  return <div ref={panel} className="pdf-panel" role="group" aria-label={title + ' PDF'}>
    {failed ? <a href={src} target="_blank" rel="noopener noreferrer">PDF를 표시할 수 없습니다. 원본 열기 ↗</a>
      : !pages.length || !width ? <span role="status">Loading PDF…</span>
      : pages.map(page => <PdfPage key={page.pageNumber} page={page} width={width} fail={setFailed}/>)}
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
        target.append(canvas)
        const task = page.render({ canvas, viewport, transform: [1, 0, 0, 1, 0, -y] })
        active.set(target, task)
        task.promise.catch(() => { if (active.get(target) === task) fail(true) })
      }
    }, { root: node.closest('.project-gallery'), rootMargin: '900px 0px' })
    for (const strip of node.children) observer.observe(strip)
    return () => {
      observer.disconnect()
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
