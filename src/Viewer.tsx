import { useEffect, type ReactNode } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { indexField, isEmptySlot, label, referenceFor, type Block } from './archive'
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

export function Viewer({ block, blocks, credits, close, edit, remove, navigate, readOnly, isReference, ownerActions }: ViewerProps) {
  const reference = isReference ? referenceFor(block) : undefined
  const description = block.description.trim() || (reference ? previewDescription : '')
  const index = blocks.indexOf(block)
  const multiple = blocks.length > 1
  const previous = blocks[(index - 1 + blocks.length) % blocks.length]
  const next = blocks[(index + 1) % blocks.length]
  useEffect(() => {
    if (!multiple) return
    const keys = (e: KeyboardEvent) => {
      if (document.querySelector('dialog.admin-dialog[open]')) return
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
      {block.gallery && block.gallery.length > 1
        ? <div className="project-gallery" tabIndex={0} aria-label="Project images">
          {block.gallery.map((src, i) => <img key={src} src={src} alt={label(block) + ' ' + (i + 1)} loading={i ? 'lazy' : 'eager'} />)}
        </div>
        : <div className="art"><BlockArt block={block.gallery ? { ...block, content: block.gallery[0] } : block}/></div>}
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
