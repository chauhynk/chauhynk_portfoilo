import { useEffect, useState } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react'
import { contains, colors, isEmptySlot, label, type Block, type Channel } from './archive'
import { Dialog, BlockArt, ProjectDate, ReferenceCredit } from './ui'
import { Connections } from './Editors'

interface ViewerProps {
  block: Block
  blocks: Block[]
  channels: Channel[]
  close: () => void
  edit: () => void
  remove: () => void
  navigate: (block: Block) => void
  goToChannel: (channel: Channel) => void
  save: (block: Block) => void
  readOnly: boolean
  isReference: boolean
}
export function Viewer({ block, blocks, channels, close, edit, remove, navigate, goToChannel, save, readOnly, isReference }: ViewerProps) {
  const [connecting, setConnecting] = useState(false)
  const [selected, setSelected] = useState(block.channels)
  const index = blocks.indexOf(block)
  const multiple = blocks.length > 1
  const previous = blocks[(index - 1 + blocks.length) % blocks.length]
  const next = blocks[(index + 1) % blocks.length]
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (!multiple || connecting) return
      if (e.key === 'ArrowLeft') navigate(previous)
      if (e.key === 'ArrowRight') navigate(next)
    }
    document.addEventListener('keydown', keys)
    return () => document.removeEventListener('keydown', keys)
  }, [navigate, previous, next, multiple, connecting])
  return <Dialog title={label(block)} className="viewer" onClose={close}>
    <div className="stage">
      <div className="art"><BlockArt block={block}/></div>
      {multiple && <>
        <button className="icon prev" aria-label="Previous block" onClick={() => navigate(previous)}><ChevronLeft /></button>
        <button className="icon next" aria-label="Next block" onClick={() => navigate(next)}><ChevronRight /></button>
      </>}
    </div>
    <aside>
      <div className="count">{index + 1} / {blocks.length}</div>
      <h2>{block.type === 'text' && !block.title ? 'Text' : label(block)}</h2>
      {block.projectDate && <ProjectDate date={block.projectDate} />}
      {isReference && <ReferenceCredit item={block} />}
      {block.description && <p>{block.description}</p>}
      {block.type === 'link' && <a href={block.content} target="_blank" rel="noopener noreferrer">
        Visit link <ArrowUpRight size={16}/>
      </a>}
      {!readOnly && <div className="edit-actions">
        <button className="secondary" onClick={edit}>
          <Pencil size={15}/>{isEmptySlot(block) ? 'Fill block' : 'Edit'}
        </button>
        <button className="icon danger" aria-label="Delete block" onClick={remove}><Trash2 size={17}/></button>
      </div>}
      <div className="linked">
        {connecting ? <>
          <Connections channels={channels} selected={selected} setSelected={setSelected} />
          <div className="actions">
            <button className="secondary" onClick={() => { setSelected(block.channels); setConnecting(false) }}>Cancel</button>
            <button className="primary" onClick={() => { save({ ...block, channels: selected }); setConnecting(false) }}>Save</button>
          </div>
        </> : <>
          <h3>Connections</h3>
          {channels.filter(c => contains(block, c)).map(c =>
            <button key={c.id} style={{ borderColor: colors[c.color] }} className="connection" onClick={() => goToChannel(c)}>{c.title}<ArrowUpRight size={16}/></button>
          )}
          {!readOnly && channels.length > 0 && <button className="connect" onClick={() => setConnecting(true)}><Plus size={16}/>Connect</button>}
          {!block.channels.length && (readOnly || !channels.length) && <p>No connections</p>}
        </>}
      </div>
    </aside>
  </Dialog>
}
