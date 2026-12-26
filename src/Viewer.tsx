import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Play, Trash2 } from 'lucide-react'
import { indexField, isEmptySlot, label, referenceFor, type Block } from './archive'
import { isVideo } from './media'
import { displayLinks } from './projectLinks'
import { Dialog, BlockArt } from './ui'

interface ViewerProps {
  block: Block
  blocks: Block[]
  credits: string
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

function VideoClip({ src, title }: { src: string, title: string }) {
  const clip = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  if (failed) return <a className="video-fallback" href={src} target="_blank" rel="noopener noreferrer">Open video ↗</a>
  return <div className="video-clip">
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

export function Viewer({ block, blocks, credits, close, edit, remove, navigate, readOnly, isReference, ownerActions }: ViewerProps) {
  const reference = isReference ? referenceFor(block) : undefined
  const description = block.description.trim() || (reference ? previewDescription : '')
  const links = displayLinks(block.links)
  const [playing, setPlaying] = useState<string>()
  const video = links.find(link => link.href === playing)?.video
  const firstVideo = links.find(link => link.video)
  const media = block.gallery ?? [block.content]
  const preview = firstVideo && block.gallery && !media.some(isVideo) &&
    <PlayButton name={'Play featured ' + firstVideo.name} play={() => setPlaying(firstVideo.href)}/>
  const player = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!video) return
    player.current?.closest('.stage')?.querySelectorAll('video').forEach(v => v.pause())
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
  return <Dialog title={label(block)} className="viewer" onClose={close}>
    {multiple && <div className="viewer-nav">
      <button className="icon" aria-label="Previous block" onClick={() => navigate(previous)}><ChevronLeft /></button>
      <button className="icon" aria-label="Next block" onClick={() => navigate(next)}><ChevronRight /></button>
    </div>}
    <div className="stage">
      {media.length > 1
        ? <div className="project-gallery" inert={!!video} tabIndex={0} aria-label="Project media">
          {media.map((src, i) => {
            const title = label(block) + ' ' + (i + 1)
            if (isVideo(src)) return <VideoClip key={src} src={src} title={title}/>
            const image = <img key={src} src={src} alt={title} loading={i ? 'lazy' : 'eager'}/>
            return i === 0 && preview ? <div key={src} className="video-preview">{image}{preview}</div> : image
          })}
        </div>
        : <div className="art" inert={!!video}>
          {block.type === 'image' && isVideo(media[0])
            ? <VideoClip key={media[0]} src={media[0]} title={label(block)}/>
            : <BlockArt block={block.gallery ? { ...block, content: media[0] } : block}/>}
          {preview}
        </div>}
      {video && <div className="project-player" ref={player}>
        <button onClick={() => setPlaying(undefined)}><ChevronLeft size={15}/>Back to images</button>
        <iframe key={video.src} title={label(block) + ' — ' + video.provider} src={video.src}
          referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen/>
      </div>}
    </div>
    <aside>
      <h2>{block.type === 'text' && !block.title ? 'Text' : label(block)}</h2>
      {description && <p className="project-description">
        {description}
        {reference && <> Image by <a href={reference.source} target="_blank" rel="noopener noreferrer">{reference.author}</a>.</>}
      </p>}
      <dl className="project-details">
        <div>
          <dt>Added</dt>
          <dd>{block.projectDate ? <time dateTime={block.projectDate}>{block.projectDate.replaceAll('-', '/')}</time> : '—'}</dd>
        </div>
        <div><dt>Category</dt><dd>{indexField.discipline(block)}</dd></div>
        <div><dt>Credits</dt><dd>{credits}</dd></div>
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
