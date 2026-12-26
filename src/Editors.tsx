import { useRef, useState, type FormEvent } from 'react'
import { Check, ImagePlus, Link2, Type, Upload, Trash2 } from 'lucide-react'
import { colors, contains, imageTypes, isChannel, isEmptySlot, label, validLink, type Archive, type Block, type Channel, type Color } from './archive'
import { disciplines } from './references'
import { BlockArt, Dialog } from './ui'

interface Actions {
  close: () => void
  remove?: () => void
}

function itemId() {
  return crypto.getRandomValues(new Uint32Array(4)).join('-')
}

function ProjectFields({ item }: { item?: Block | Channel }) {
  const categories = new Set<string>(disciplines)
  if (item?.discipline) categories.add(item.discipline)
  return <div className="project-fields">
    <label>Discipline
      <select name="discipline" defaultValue={item?.discipline ?? ''}>
        <option value="">Uncategorized</option>
        {[...categories].map(d => <option key={d}>{d}</option>)}
      </select>
    </label>
    <label>Project date<input type="date" name="projectDate" max="9999-12-31" defaultValue={item?.projectDate} /></label>
  </div>
}

function projectFields(data: FormData) {
  return {
    discipline: String(data.get('discipline') || '') || undefined,
    projectDate: String(data.get('projectDate')) || undefined,
  }
}

function useImageUpload(initial = '') {
  const [src, setSrc] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  function upload(file?: File) {
    if (!file || busy) return
    if (!imageTypes.includes(file.type)) return setError('Choose a JPG, PNG, GIF, WebP or AVIF image.')
    setBusy(true)
    setError('')
    const reader = new FileReader()
    reader.onload = async () => {
      const image = new Image()
      image.src = String(reader.result)
      try {
        await image.decode()
        setSrc(image.src)
      } catch {
        setError('The image could not be decoded.')
      } finally {
        setBusy(false)
      }
    }
    reader.onerror = () => { setBusy(false); setError('Could not read this file.') }
    reader.readAsDataURL(file)
  }
  const picker = <>
    <input hidden type="file" ref={input} accept={imageTypes.join(',')} onChange={e => {
      upload(e.target.files?.[0])
      e.target.value = ''
    }} />
    <button type="button" className="upload" onClick={() => input.current?.click()}
      onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(e.dataTransfer.files[0]) }}>
      {src ? <img src={src} alt="Selected" /> : <Upload size={22}/>}
      {busy ? 'Reading image…' : src ? 'Replace image' : 'Choose an image or drop it here'}
    </button>
    {error && <p role="alert">{error}</p>}
  </>
  return { src, busy, picker, clear: () => setSrc('') }
}

function Footer({ close, remove, action }: Actions & { action: string }) {
  return <div className="actions">
    {remove && <button type="button" className="icon danger" aria-label="Delete" onClick={remove}><Trash2 size={18} /></button>}
    <button type="button" className="secondary" onClick={close}>Cancel</button>
    <button className="primary" type="submit">{action}</button>
  </div>
}

export function ChannelEditor({ channel, current, channels, save, ...actions }: Actions & {
  channel?: Channel, current?: Channel, channels: Channel[], save: (channel: Channel) => void
}) {
  const [color, setColor] = useState<Color>(channel?.color ?? 'Green')
  const cover = useImageUpload(channel?.cover)
  const [selected, setSelected] = useState(channel?.channels ?? (current ? [current.id] : []))
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (cover.busy) return
    const data = new FormData(e.currentTarget)
    const title = String(data.get('title')).trim()
    if (title) save({ kind: 'channel', id: channel?.id ?? itemId(), color, title, channels: selected,
      ...projectFields(data), cover: cover.src || undefined,
      description: String(data.get('description')).trim() })
  }
  return <Dialog title={channel ? 'Edit channel' : 'New channel'} onClose={actions.close}>
    <form onSubmit={submit}>
      <label>Channel name<input name="title" defaultValue={channel?.title} required pattern=".*\S.*" maxLength={100} autoFocus /></label>
      <ProjectFields item={channel} />
      <fieldset className="cover"><legend>Cover image</legend>
        {cover.picker}
        {cover.src && <button type="button" className="secondary" onClick={cover.clear}>Remove cover</button>}
      </fieldset>
      <label>Description<textarea name="description" defaultValue={channel?.description} placeholder="Optional" /></label>
      <fieldset><legend>Color</legend>
        <div className="swatches">
          {(Object.keys(colors) as Color[]).map(key =>
            <button type="button" key={key} aria-label={key} aria-pressed={key === color}
              style={{ background: colors[key] }} onClick={() => setColor(key)}>
              {key === color && <Check size={16}/>}
            </button>)}
        </div>
      </fieldset>
      {channels.length > 0 && <Connections channels={channels} selected={selected} setSelected={setSelected} />}
      <Footer {...actions} action={channel ? 'Save changes' : 'Create channel'} />
    </form>
  </Dialog>
}

export function ChannelContents({ archive, channel, close, save }: Actions & {
  archive: Archive, channel: Channel, save: (data: Archive) => void
}) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(() =>
    new Set(archive.items.filter(item => contains(item, channel)).map(item => item.id)))
  const choices = archive.items.filter(item => item.id !== channel.id &&
    !isEmptySlot(item) && label(item).toLowerCase().includes(query.trim().toLowerCase()))

  function submit(e: FormEvent) {
    e.preventDefault()
    const items = archive.items.map(item => {
      if (selected.has(item.id) === contains(item, channel)) return item
      const channels = selected.has(item.id)
        ? [...item.channels, channel.id]
        : item.channels.filter(id => id !== channel.id)
      return { ...item, channels }
    })
    save({ ...archive, items })
  }
  return <Dialog title={'Connect to ' + channel.title} onClose={close}>
    <form onSubmit={submit}>
      <input aria-label="Search available items" placeholder="Search blocks and channels" value={query}
        onChange={e => setQuery(e.target.value)} autoFocus />
      <div className="choices list">
        {choices.map(item => <label key={item.id} className="tile">
          {isChannel(item) ? <span className="channel-swatch" style={{ borderColor: colors[item.color] }} /> : <span className="art"><BlockArt block={item}/></span>}
          <span className="list-name">{label(item)}</span>
          <input type="checkbox" aria-label={label(item)} checked={selected.has(item.id)} onChange={e => {
            const next = new Set(selected)
            if (e.target.checked) next.add(item.id)
            else next.delete(item.id)
            setSelected(next)
          }}/>
        </label>)}
        {!choices.length && <p>{query ? 'No matching items' : 'No other channels or filled blocks yet.'}</p>}
      </div>
      <Footer close={close} action="Save connections" />
    </form>
  </Dialog>
}

export function ProfileEditor({ archive, save, close }: Actions & { archive: Archive, save: (archive: Archive) => void }) {
  return <Dialog title="Edit portfolio" onClose={close}>
    <form onSubmit={e => {
      e.preventDefault()
      const data = new FormData(e.currentTarget)
      save({ ...archive, name: String(data.get('name')).trim(), title: String(data.get('title')).trim(),
        description: String(data.get('description')).trim(), cv: String(data.get('cv')).trim() || undefined })
    }}>
      <label>Display name<input name="name" defaultValue={archive.name} maxLength={60} required pattern=".*\S.*" /></label>
      <label>Portfolio title<input name="title" defaultValue={archive.title} maxLength={90} required pattern=".*\S.*" /></label>
      <label>Portfolio introduction<textarea name="description" defaultValue={archive.description} placeholder="Optional" /></label>
      <label>CV<textarea name="cv" defaultValue={archive.cv} rows={6} placeholder="Shown in About" /></label>
      <Footer close={close} action="Save changes" />
    </form>
  </Dialog>
}

export function Connections({ channels, selected, setSelected }: {
  channels: Channel[], selected: string[], setSelected: (ids: string[]) => void
}) {
  return <fieldset>
    <legend>Connect to channels</legend>
    <div className="connections">
      {channels.map(c => <label key={c.id}>
        <input type="checkbox" checked={selected.includes(c.id)} onChange={e =>
          setSelected(e.target.checked ? [...selected, c.id] : selected.filter(id => id !== c.id))} />
        <span>{c.title}</span>
      </label>)}
    </div>
  </fieldset>
}

const media = { image: [ImagePlus, 'Image'], text: [Type, 'Text'], link: [Link2, 'Link'] } as const
type Media = keyof typeof media

export function BlockEditor({ block, channels, current, save, ...actions }: Actions & {
  block?: Block, channels: Channel[], current?: Channel, save: (block: Block) => void
}) {
  const [type, setType] = useState<Media>(!block || block.type === 'placeholder' ? 'image' : block.type)
  const [selected, setSelected] = useState(block?.channels ?? (current ? [current.id] : []))
  const image = useImageUpload(block?.type === 'image' ? block.content : '')
  const [content, setContent] = useState({
    text: block?.type === 'text' ? block.content : '',
    link: block?.type === 'link' ? block.content : '',
  })
  const [error, setError] = useState('')
  const editing = block && !isEmptySlot(block)
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (image.busy) return
    const data = new FormData(e.currentTarget)
    const title = String(data.get('title')).trim()
    const value = type === 'image' ? image.src : content[type].trim()
    const placeholder = type === 'image' && !value
    if (placeholder && !title) return setError('Choose an image or add a project title.')
    if (!placeholder && !value) return setError('Add content to this block.')
    if (type === 'link' && !validLink(value)) return setError('Enter a full URL starting with https:// or http://.')
    save({ kind: 'block', id: block?.id ?? itemId(), type: placeholder ? 'placeholder' : type, channels: selected,
      ...projectFields(data),
      credits: String(data.get('credits')).trim() || undefined,
      content: value, title, description: String(data.get('description')).trim() })
  }
  return <Dialog title={editing ? 'Edit block' : block ? 'Fill block' : 'New block'} onClose={actions.close}>
    <form onSubmit={submit}>
      <div className="media-tabs">
        {(Object.keys(media) as Media[]).map(key => {
          const [Icon, name] = media[key]
          return <button key={key} type="button" aria-pressed={type === key}
            onClick={() => { setType(key); setError('') }}><Icon size={16}/>{name}</button>
        })}
      </div>
      {type === 'image' && image.picker}
      {type === 'text' && <label>Text<textarea rows={5} required placeholder="Write something…" value={content.text}
        onChange={e => setContent({ ...content, text: e.target.value })} /></label>}
      {type === 'link' && <label>URL<input type="url" required placeholder="https://" value={content.link}
        onChange={e => setContent({ ...content, link: e.target.value })} /></label>}
      {error && <p role="alert">{error}</p>}
      <label>Title<input name="title" defaultValue={block?.title} maxLength={160} placeholder="Optional" /></label>
      <ProjectFields item={block} />
      <label>Description<textarea name="description" defaultValue={block?.description} placeholder="Optional" rows={2} /></label>
      <label>Credits<textarea name="credits" defaultValue={block?.credits} rows={2}
        placeholder="One name and role per line" /></label>
      {channels.length > 0 && <Connections channels={channels} selected={selected} setSelected={setSelected} />}
      <Footer {...actions} action={editing ? 'Save changes' : 'Add block'} />
    </form>
  </Dialog>
}
