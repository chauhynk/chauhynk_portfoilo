import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { isPdf, isVideo } from './media'
import { isChannel, label, referenceFor, type Block, type Item } from './archive'

export function Menu({ name, className = '', trigger, children }: {
  name: string, className?: string, trigger: ReactNode, children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        root.current?.querySelector('button')?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  return <div className={'menu ' + className} ref={root}>
    <button className="trigger" aria-label={name} aria-expanded={open}
      onClick={() => setOpen(v => !v)}>{trigger}</button>
    {open && <div className="popover" onClick={() => setOpen(false)}>{children}</div>}
  </div>
}

export function Dialog({ title, children, onClose, className = '' }: {
  title: string, children: ReactNode, onClose: () => void, className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = ref.current!
    element.showModal()
    if (className === 'viewer') element.focus({ preventScroll: true })
    return () => element.close()
  }, [className])
  return <dialog ref={ref} className={className} aria-label={title}
    onCancel={e => { e.preventDefault(); onClose() }}
    onClick={e => { if (e.target === ref.current) onClose() }}>
    <div className="dialog-body">
      <button className="icon close" aria-label="Close" onClick={onClose}><X size={21} /></button>
      {className !== 'viewer' && <h2>{title}</h2>}
      {children}
    </div>
  </dialog>
}

function Thumbnail({ src, title }: { src?: string, title: string }) {
  if (src && isVideo(src)) return <video className="image" src={src + '#t=0.001'} muted playsInline preload="metadata" aria-hidden="true"/>
  if (src) return <img className="image" src={src} alt={title} loading="lazy" />
  return <svg className="placeholder" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
    <path d="M0,0L100,100 M100,0L0,100" vectorEffect="non-scaling-stroke"/>
  </svg>
}

export function ProjectDate({ date }: { date: string }) {
  return <time className="project-date" dateTime={date}>{date.replaceAll('-', '.')}</time>
}

export function ReferenceCredit({ item }: { item: Item }) {
  const ref = referenceFor(item)
  if (!ref) return null
  return <p><a href={ref.source} target="_blank" rel="noopener noreferrer">
    Image by {ref.author} <ArrowUpRight size={14} />
  </a></p>
}

export function prepareProject(item: Item) {
  if (item.kind !== 'block') return
  const first = item.gallery?.[0]
  if (typeof first !== 'string' || !isPdf(first)) return
  const preview = item.pdfPreviews?.[first]
  if (!preview) return
  const image = new Image()
  image.fetchPriority = 'high'
  image.src = preview.image
  void image.decode().catch(() => {})
}

export function ProjectThumbnail({ item }: { item: Item }) {
  const cover = isChannel(item) ? item.cover : item.type === 'image' ? item.content : undefined
  return <Thumbnail src={cover} title="" />
}

export function ProjectCard({ item, metadata }: { item: Item, metadata: string }) {
  const title = item.title || (isChannel(item) || item.type === 'placeholder' ? 'Project title' : label(item))
  return <>
    <ProjectThumbnail item={item} />
    <span className="project-info">
      <span className="project-title">{title}</span>
      {metadata && <span className="project-meta">{metadata}</span>}
    </span>
  </>
}

export function BlockArt({ block }: { block: Block }) {
  if (block.type === 'text') return <span className="text-art">{block.content}</span>
  if (block.type === 'link') return <span className="link-art">
    <ArrowUpRight size={25} />{label(block)}<small>{new URL(block.content).hostname}</small>
  </span>
  return <Thumbnail src={block.content} title={label(block)} />
}
