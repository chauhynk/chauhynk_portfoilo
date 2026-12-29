import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react'
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist'
import { bookSpread } from './book'
import './book.css'

type Props = {
  doc?: PDFDocumentProxy
  title: string
  ratio: number
  fail: (value: boolean) => void
  children: ReactNode
}

export function PdfBook({ doc, title, ratio, fail, children }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ x: number, y: number } | undefined>(undefined)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [large, setLarge] = useState(false)
  const [page, setPage] = useState(1)
  const [from, setFrom] = useState(0)
  const [pending, setPending] = useState(0)
  const [error, setError] = useState(false)
  const [ready, setReady] = useState<Set<number>>(() => new Set())
  const count = doc?.numPages ?? 1
  const single = size.w < 610 || ratio > 1.1
  const width = Math.floor(Math.min(size.w / (single ? 1 : 2), size.h * ratio))
  const height = Math.round(width / ratio)
  const current = bookSpread(page, count, single)
  const previous = from ? bookSpread(from, count, single) : undefined
  const loaded = current.pages.every(n => ready.has(n))
  const nearby = new Set(current.pages)
  // Render at most one spread on either side, only after the visible pages.
  if (loaded && doc) {
    for (const n of [current.previous, current.next]) {
      if (n) bookSpread(n, count, single).pages.forEach(i => nearby.add(i))
    }
  }
  previous?.pages.forEach(n => nearby.add(n))

  useEffect(() => {
    const node = area.current!
    const observer = new ResizeObserver(() => setSize({ w: node.clientWidth, h: node.clientHeight }))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const mark = useCallback((n: number, complete: boolean) => {
    setReady(old => {
      if (old.has(n) === complete) return old
      const next = new Set(old)
      if (complete) next.add(n)
      else next.delete(n)
      return next
    })
  }, [])

  function turn(next: number) {
    if (doc && next && !from && !pending && !error) setPending(next)
  }
  useEffect(() => {
    if (!pending || !bookSpread(pending, count, single).pages.every(n => ready.has(n))) return
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setFrom(page)
    setPage(bookSpread(pending, count, single).start)
    setPending(0)
  }, [pending, ready, page, count, single])
  useEffect(() => {
    if (!from) return
    const timer = window.setTimeout(() => setFrom(0), 520)
    return () => clearTimeout(timer)
  }, [from])

  // The outer viewer also handles arrows. The book owns them while in view.
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      const node = root.current!
      if (node.closest('[inert]') || document.querySelector('dialog.admin-dialog[open]')) return
      if (e.key === 'Escape' && large) {
        e.preventDefault()
        setLarge(false)
        return
      }
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const gallery = node.closest('.project-gallery')!.getBoundingClientRect()
      const middle = gallery.y + gallery.height / 2
      const box = node.getBoundingClientRect()
      if (!large && (middle < box.top || middle >= box.bottom)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      turn(e.key === 'ArrowLeft' ? current.previous : current.next)
    }
    document.addEventListener('keydown', keys, true)
    return () => document.removeEventListener('keydown', keys, true)
  })

  const onError = useCallback(() => {
    setError(true)
    setPending(0)
    setLarge(false)
    fail(true)
  }, [fail])

  const shift = single ? 0 : current.start === 1 ? -25 : current.start === count ? 25 : 0
  const direction = !from ? '' : page > from ? 'forward' : 'back'
  return <div className={'pdf-book' + (large ? ' expanded' : '')} ref={root} role="group" aria-label={title}>
    <div className="book-area" ref={area}
      onPointerDown={e => {
        if (e.button !== 0 || !e.isPrimary) return
        e.currentTarget.setPointerCapture(e.pointerId)
        gesture.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerCancel={() => { gesture.current = undefined }}
      onPointerUp={e => {
        const start = gesture.current
        if (!start || !e.isPrimary) return
        gesture.current = undefined
        const dx = e.clientX - start.x, dy = e.clientY - start.y
        if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) turn(dx < 0 ? current.next : current.previous)
        else if (Math.hypot(dx, dy) < 8) {
          const box = e.currentTarget.getBoundingClientRect()
          const left = e.clientX < box.left + box.width / 2
          turn(current.start === 1 ? current.next : current.start === count || left ? current.previous : current.next)
        }
      }}>
      <div className={'book-spread ' + (single ? 'single ' : '') + direction}
        style={{ width: width * (single ? 1 : 2), height, transform: 'translateX(' + shift + '%)' }}>
        {[...nearby].map(n => {
          const active = current.pages.includes(n)
          const outgoing = previous?.pages.includes(n)
          const side = single ? 'solo' : n % 2 ? 'right' : 'left'
          return <div key={n} aria-hidden={!active} className={'book-leaf ' + side +
            (active ? ' active' : outgoing ? ' outgoing' : '')}>
            {n === 1 && children}
            {doc && width > 0 && <BookCanvas doc={doc} number={n} width={width} height={height} mark={mark} fail={onError}/>}
          </div>
        })}
      </div>
    </div>
    <div className="book-controls">
      <button type="button" aria-label="Previous page" disabled={error || !current.previous} onClick={() => turn(current.previous)}><ChevronLeft size={18}/></button>
      <span aria-live="polite" aria-busy={!!pending}>{current.start}{current.end !== current.start && '–' + current.end} / {doc ? count : '…'}</span>
      <button type="button" aria-label="Next page" disabled={error || !current.next} onClick={() => turn(current.next)}><ChevronRight size={18}/></button>
      <button type="button" className="book-zoom" aria-label={large ? 'Exit expanded view' : 'Expand book'} aria-pressed={large}
        onClick={() => setLarge(!large)}>{large ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}</button>
    </div>
  </div>
}

type CanvasProps = Pick<Props, 'fail'> & {
  doc: PDFDocumentProxy, number: number, width: number, height: number,
  mark: (page: number, ready: boolean) => void
}

function BookCanvas({ doc, number, width, height, mark, fail }: CanvasProps) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = root.current!
    let cancelled = false
    let task: RenderTask | undefined
    async function render() {
      const page = await doc.getPage(number)
      if (cancelled) return
      const base = page.getViewport({ scale: 1 })
      const scale = Math.min(width / base.width, height / base.height) * Math.min(2, devicePixelRatio)
      const viewport = page.getViewport({ scale: Math.min(scale, 2048 / Math.max(base.width, base.height)) })
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      task = page.render({ canvas, viewport })
      try {
        await task.promise
      } finally {
        page.cleanup()
      }
      if (!cancelled) {
        node.replaceChildren(canvas)
        mark(number, true)
      }
    }
    render().catch(() => { if (!cancelled) fail(true) })
    return () => {
      cancelled = true
      task?.cancel()
      mark(number, false)
    }
  }, [doc, number, width, height, mark, fail])
  return <div className="book-canvas" ref={root} role="img" aria-label={'Page ' + number}/>
}
