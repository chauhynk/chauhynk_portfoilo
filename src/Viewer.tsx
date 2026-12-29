import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Play, Trash2 } from 'lucide-react'
import { indexField, isEmptySlot, label, referenceFor, type Block } from './archive'
import { PdfPanel } from './PdfPanel'
import { mediaGap } from './mediaSpacing'
import { isPdf, isVideo } from './media'
import { displayLinks, type VideoLink } from './projectLinks'
import { CvLanguage } from './CvLanguage'
import { projectEnglish } from './projectText'
import { Dialog, BlockArt } from './ui'

interface ViewerProps {
  block: Block
  blocks: Block[]
  credits: string
  english: boolean
  setEnglish: (value: boolean) => void
  close: () => void
  edit: () => void
  remove: () => void
  navigate: (block: Block) => void
  readOnly: boolean
  isReference: boolean
  ownerActions?: ReactNode
}

const previewDescription = 'This project explores how a single image changes as it moves between a printed page, a poster and a screen. Each study pairs the same photograph with a different scale of type. In some versions, the words sit quietly in the margin. In others, they cross the image and draw attention to details that might otherwise go unnoticed. Seen together, the studies trace how the eye moves from a line of text to a face, a shadow or the edge of a frame.'

function PlayButton({ name, play }: { name: string, play: () => void }) {
  return <button className="media-play" aria-label={name} onClick={play}>
    <Play size={18} fill="currentColor"/>
  </button>
}

function VideoFrame({ src, title }: { src: string, title: string }) {
  return <iframe title={title} src={src} referrerPolicy="strict-origin-when-cross-origin"
    allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen/>
}

function InlineVideo({ link, title, active, play, gap }: {
  gap?: number
  link: VideoLink, title: string, active: boolean, play: () => void
}) {
  return <div className="inline-video" style={{ marginTop: gap }}>
    <div className="inline-player">
      {active ? <VideoFrame src={link.src} title={title + ' — ' + link.provider}/> : <>
        {link.poster && <img src={link.poster} alt="" loading="lazy" onError={e => { e.currentTarget.hidden = true }}/>}
        <PlayButton name={'Play ' + link.provider + ' · ' + title} play={play}/>
      </>}
    </div>
    <a href={link.href} target="_blank" rel="noopener noreferrer">{link.provider} <ArrowUpRight size={13}/></a>
  </div>
}

function VideoClip({ src, title, gap }: { src: string, title: string, gap?: number }) {
  const clip = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  if (failed) return <a className="video-fallback" style={{ marginTop: gap }} href={src} target="_blank" rel="noopener noreferrer">Open video ↗</a>
  return <div className="video-clip" style={{ marginTop: gap }}>
    <video ref={clip} src={src + '#t=0.001'} aria-label={title} playsInline preload="metadata"
      controls={started} onError={() => setFailed(true)} onPlay={e => {
        const active = e.currentTarget
        active.closest('.stage')?.querySelectorAll('video').forEach(v => { if (v !== active) v.pause() })
        setStarted(true)
      }}/>
    {!started && <PlayButton name="Play video" play={() => {
      clip.current?.play().catch(() => setStarted(true))
    }}/>}
  </div>
}

export function Viewer({ block, blocks, credits, english, setEnglish, close, edit, remove, navigate, readOnly, isReference, ownerActions }: ViewerProps) {
  const reference = isReference ? referenceFor(block) : undefined
  const translation = projectEnglish(block)
  const bilingual = Object.values(translation).some(value => value?.trim()) || block.additionalCategories?.some(c => c.english)
  const en = english && bilingual ? translation : undefined
  const title = en?.title || label(block)
  const description = en?.description || block.description.trim() || (reference ? previewDescription : '')
  const links = displayLinks(block.links)
  const [playing, setPlaying] = useState<string>()
  const video = links.find(link => link.href === playing)?.video
  const firstVideo = links.find(link => link.video)
  const media = block.gallery ?? [block.embeddedVideo ?? block.content]
  const first = media[0]
  const [inline, setInline] = useState<string>()
  const firstIsPdf = block.type === 'image' && typeof first === 'string' && isPdf(first)
  const preview = firstVideo && block.gallery && !firstIsPdf && !media.some(item => typeof item !== 'string' || isVideo(item)) &&
    <PlayButton name={'Play featured ' + firstVideo.name} play={() => setPlaying(firstVideo.href)}/>
  const stage = useRef<HTMLDivElement>(null)
  const player = useRef<HTMLDivElement>(null)
  function playInline(link: VideoLink) {
    stage.current?.querySelectorAll('video').forEach(v => v.pause())
    setInline(link.href)
  }
  useEffect(() => {
    if (!video) return
    setInline(undefined)
    stage.current?.querySelectorAll('video').forEach(v => v.pause())
    player.current?.scrollIntoView({ block: 'nearest' })
  }, [video?.src])
  const index = blocks.indexOf(block)
  const multiple = blocks.length > 1
  const previous = blocks[(index - 1 + blocks.length) % blocks.length]
  const next = blocks[(index + 1) % blocks.length]
  useEffect(() => {
    if (!multiple) return
    const keys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLVideoElement || document.querySelector('dialog.admin-dialog[open]')) return
      if (e.key === 'ArrowLeft') navigate(previous)
      if (e.key === 'ArrowRight') navigate(next)
    }
    document.addEventListener('keydown', keys)
    return () => document.removeEventListener('keydown', keys)
  }, [navigate, previous, next, multiple])
  return <Dialog title={title} className="viewer" onClose={close}>
    {multiple && <div className="viewer-nav">
      <button className="icon" aria-label="Previous block" onClick={() => navigate(previous)}><ChevronLeft /></button>
      <button className="icon" aria-label="Next block" onClick={() => navigate(next)}><ChevronRight /></button>
    </div>}
    <div className="stage" ref={stage} onPlay={() => setInline(undefined)}>
      {media.length > 1 || firstIsPdf
        ? <div className="project-gallery" inert={!!video} tabIndex={0} aria-label="Project media">
          {media.map((src, i) => {
            const gap = mediaGap(block.mediaSpacing, i)
            const mediaTitle = title + ' ' + (i + 1)
            if (typeof src !== 'string') return <InlineVideo key={src.href} link={src} title={mediaTitle} gap={gap}
              active={inline === src.href} play={() => playInline(src)}/>
            if (isPdf(src)) return <PdfPanel key={src + (block.bookIndexes?.includes(i) ? '#book' : '')} src={src} book={block.bookIndexes?.includes(i)} title={mediaTitle} gap={gap} preview={block.pdfPreviews?.[src]}
              cover={i === 0 && block.gallery ? block.content : undefined}/>
            if (isVideo(src)) return <VideoClip key={src} src={src} title={mediaTitle} gap={gap}/>
            const image = <img key={src} src={src} alt={mediaTitle} style={{ marginTop: gap }} loading={i ? 'lazy' : 'eager'}/>
            return i === 0 && preview ? <div key={src} className="video-preview">{image}{preview}</div> : image
          })}
        </div>
        : <div className="art" inert={!!video}>
          {typeof first !== 'string'
            ? <InlineVideo link={first} title={title} active={inline === first.href} play={() => playInline(first)}/>
            : block.type === 'image' && isVideo(first)
              ? <VideoClip key={first} src={first} title={title}/>
              : <BlockArt block={block.gallery ? { ...block, title, content: first } : block}/>}
          {preview}
        </div>}
      {video && <div className="project-player" ref={player}>
        <button onClick={() => setPlaying(undefined)}><ChevronLeft size={15}/>Back to images</button>
        <VideoFrame key={video.src} title={title + ' — ' + video.provider} src={video.src}/>
      </div>}
    </div>
    <aside>
      <div className="project-heading">
        <h2 lang={en?.title ? 'en' : undefined}>{block.type === 'text' && !block.title ? 'Text' : title}</h2>
        {bilingual && <CvLanguage english={english} select={setEnglish}/>}
      </div>
      {description && <p className="project-description" lang={en?.description ? 'en' : /[가-힣]/.test(description) ? 'ko' : undefined}>
        {description}
        {reference && <> Image by <a href={reference.source} target="_blank" rel="noopener noreferrer">{reference.author}</a>.</>}
      </p>}
      <dl className="project-details">
        <div>
          <dt>Added</dt>
          <dd>{block.projectDate ? <time dateTime={block.projectDate}>{block.projectDate.replaceAll('-', '/')}</time> : '—'}</dd>
        </div>
        <div><dt>Category</dt><dd>{indexField.discipline(block, english)}</dd></div>
        <div><dt>Credits</dt><dd>{en?.credits || credits}</dd></div>
        {links.length > 0 && <div>
          <dt>Links</dt>
          <dd className="project-links">{links.map(({ name, href, video }) =>
            <span key={href}>
              {video && <button aria-label={'Play ' + name} aria-pressed={href === playing}
                onClick={() => setPlaying(href)}><Play size={11} fill="currentColor"/>{name}</button>}
              <a href={href} target="_blank" rel="noopener noreferrer" title={href}
                aria-label={'Open ' + name + ' in a new tab'}>
                {!video && name}<ArrowUpRight size={14}/>
              </a>
            </span>
          )}</dd>
        </div>}
      </dl>
      {block.type === 'link' && <a className="visit-link" href={block.content} target="_blank" rel="noopener noreferrer">
        Visit link <ArrowUpRight size={16}/>
      </a>}
      {ownerActions}
      {!readOnly && <div className="edit-actions">
        <button className="secondary" onClick={edit}>
          <Pencil size={15}/>{isEmptySlot(block) ? 'Fill block' : 'Edit'}
        </button>
        <button className="icon danger" aria-label="Delete block" onClick={remove}><Trash2 size={17}/></button>
      </div>}
    </aside>
  </Dialog>
}
