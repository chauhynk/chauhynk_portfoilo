import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import {
  ArrowUpDown, Check, ChevronDown, Download, Ellipsis, LayoutGrid, List, Pencil, Plus,
  FileCode2, Link2, Square, SquareDashed, Trash2, Upload,
} from 'lucide-react'
import {
  colors, contains, downloadArchive, downloadWebsite, isBlock, isChannel, isEmptySlot, label, parseArchive,
  indexField, matchesIndex, type Selection, previewItem, remove, saveArchive, searchItems, withItem, type Archive, type Item, type Channel, type Block,
} from './archive'
import { prepareProject, BlockArt, Dialog, Menu, ProjectCard, ProjectDate, ReferenceCredit } from './ui'
import { BlockEditor, ChannelContents, ChannelEditor, ProfileEditor } from './Editors'
import { IndexHeading, ProjectIndex, ProjectTable } from './ProjectIndex'
import { compareProjectDates, splitCollections } from './collections'
import { Cv } from './Cv'
import { Viewer } from './Viewer'

const filters = ['All', 'Channels', 'Blocks'] as const
type Filter = typeof filters[number]
const orders = ['Newest first', 'Oldest first', 'Name A–Z'] as const
type Order = typeof orders[number]
type Editor = { type: 'profile' | 'connections' } | { type: 'channel', item?: Channel } | { type: 'block', item?: Block }
type Confirmation = { title: string, body: string, action: string, confirm: () => void }
function route() {
  const [, id, block] = location.hash.split('/')
  return { id: id || undefined, block: block || undefined }
}
function path(id?: string, block?: string) {
  return '#/' + (id || '') + (block ? '/' + block : '')
}

type OwnerTools = {
  header: ReactNode
  actions: (item: Item, detail?: boolean) => ReactNode
}

export function App({ initial, readOnly, owner }: { initial: Archive, readOnly: boolean, owner?: OwnerTools }) {
  const [local, setArchive] = useState(initial)
  const archive = readOnly ? initial : local
  const [view, setView] = useState(route)
  const [selection, select] = useState<Selection>({})
  const [viewerEnglish, setViewerEnglish] = useState(false)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('All')
  const [order, setOrder] = useState<Order>(orders[0])
  const [list, setList] = useState(false)
  const [editor, setEditor] = useState<Editor>()
  const [confirmation, setConfirmation] = useState<Confirmation>()
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const { name, title } = archive
  const preview = archive.showReferences
  const items = preview ? archive.items.map(previewItem) : archive.items
  const originals = new Map(archive.items.map(item => [item.id, item]))
  const channels = items.filter(isChannel)
  const blocks = items.filter(isBlock)
  const current = channels.find(c => c.id === view.id)
  const profilePage = view.id === 'cv' || view.id === 'contact' ? view.id : undefined
  const active = blocks.find(b => b.id === view.block)
  const works = view.id === 'works'
  const collection = works ? 'works' : 'projects'
  const collections = splitCollections(items)
  const scoped = searchItems(current ? items.filter(item => contains(item, current)) : collections[collection], query)
  const searchLabel = works ? 'Search works' : 'Search projects'
  const groups = { All: scoped, Channels: scoped.filter(isChannel), Blocks: scoped.filter(isBlock) }
  const visible = current ? [...groups[filter]] : scoped.filter(i => matchesIndex(i, selection))
  if (order === 'Name A–Z') visible.sort((a, b) => label(a).localeCompare(label(b)))
  else if (!current) visible.sort((a, b) => compareProjectDates(a, b, order === 'Oldest first'))
  else if (order === 'Oldest first') visible.reverse()
  const sequence = visible.filter(isBlock)
  const blanks = archive.items.filter(isEmptySlot).length

  // Warm only the first two lightweight previews, never the PDFs themselves.
  const [firstPreview, secondPreview] = active || profilePage ? [] : sequence.slice(0, 2).map(item => {
    const first = item.gallery?.[0]
    return typeof first === 'string' ? item.pdfPreviews?.[first]?.image : undefined
  })
  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    for (const src of [firstPreview, secondPreview]) {
      if (!src) continue
      const image = new Image()
      image.src = src
      void image.decode().catch(() => {})
    }
  }, [firstPreview, secondPreview])

  useEffect(() => {
    document.title = name + ' / ' + (profilePage === 'contact' ? 'Contact' : profilePage === 'cv' ? 'CV' : works ? 'Works' : current?.title ?? title)
  }, [name, title, current, profilePage, works])
  function resetIndex() {
    setQuery('')
    select({})
    setList(false)
    setOrder(orders[0])
  }
  useEffect(() => {
    const change = () => {
      const next = route()
      if (next.id !== view.id) {
        if (!next.id || next.id === 'works' || next.id === 'cv' || next.id === 'contact') resetIndex()
        setFilter('All')
        window.scrollTo(0, 0)
      }
      setEditor(undefined)
      setConfirmation(undefined)
      setView(next)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [view.id])

  // A live update can remove the project currently open in the viewer.
  useEffect(() => {
    if (readOnly && view.block && !active) {
      history.replaceState(history.state, '', path(view.id))
      setView({ id: view.id, block: undefined })
    }
  }, [readOnly, view.block, active, view.id])

  function go(c?: Channel) {
    setFilter('All')
    setQuery('')
    if (!c && !current) select({})
    location.hash = path(c?.id)
    window.scrollTo(0, 0)
  }
  function show(block?: Block) {
    // Close immediately even in previews that ignore history.back().
    setView({ id: view.id, block: block?.id })
    const target = path(view.id, block?.id)
    // Reuse the viewer entry when switching works or reopening from the same list.
    if (profilePage === 'cv' && !block && history.state?.cvViewer) {
      history.back()
    } else if (profilePage === 'cv' && block && !active) {
      history.pushState({ cvViewer: true }, '', target)
    } else if (block && !active && !history.state?.viewer) {
      history.pushState({ viewer: true }, '', target)
    } else {
      history.replaceState(history.state, '', target)
    }
  }
  function open(item: Item) {
    if (isChannel(item)) return go(item)
    if (isEmptySlot(item) && !readOnly) return setEditor({ type: 'block', item })
    show(item)
  }

  async function commit(data: Archive, done?: () => void) {
    if (readOnly || saving) return
    setSaving(true)
    try {
      await saveArchive(data)
      setArchive(data)
      setEditor(undefined)
      setConfirmation(undefined)
      done?.()
    } catch {
      setError('Could not save. Check available browser storage and try again.')
    } finally {
      setSaving(false)
    }
  }
  function saveItem(item: Item) {
    commit(withItem(archive, item), () => {
      if (!items.some(i => i.id === item.id)) {
        select({})
        if (isChannel(item)) go(item)
        else {
          if (current && !contains(item, current)) go()
          setFilter('All')
          setOrder(orders[0])
          window.scrollTo(0, 0)
        }
      }
      if (isBlock(item) && current && !contains(item, current)) show()
    })
  }
  function askRemove(item: Item) {
    setConfirmation({
      title: isChannel(item) ? 'Delete channel?' : 'Delete block?',
      body: isChannel(item) ? 'Its contents will stay in your portfolio.' : 'This will remove the block from your portfolio and every connected channel.',
      action: 'Delete',
      confirm: () => commit(remove(archive, item), () => isChannel(item) ? go() : show()),
    })
  }
  async function load(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    e.target.value = ''
    if (!selected) return
    try {
      const data = parseArchive(await selected.text())
      setConfirmation({
        title: 'Import portfolio?',
        body: 'This will replace the archive on this browser with “' + data.title + '” (' + data.items.length + ' items).',
        action: 'Import',
        confirm: () => commit(data, () => { select({}); go() }),
      })
    } catch {
      setError('Choose a valid exported portfolio file (.json).')
    }
  }
  const newBlock = () => setEditor({ type: 'block' })
  const newChannel = () => setEditor({ type: 'channel' })
  const connect = () => setEditor({ type: 'connections' })
  const editProfile = () => setEditor({ type: 'profile' })
  const close = () => setEditor(undefined)
  const activeSource = active && originals.get(active.id)
  const channelSource = current && originals.get(current.id)
  const emptyFilter = query.trim() || filter !== 'All' || (!current && (selection.year || selection.discipline))
  const sort = <Menu name="Sort" className="sort" trigger={<><span>{order}</span><ChevronDown size={15}/><ArrowUpDown size={17}/></>}>
    {orders.map(o => <button key={o} onClick={() => setOrder(o)}>{o}{order === o && <Check/>}</button>)}
  </Menu>

  return <>
    <header className="portfolio-header">
      <input type="search" className="project-search" placeholder={searchLabel} aria-label={searchLabel}
        value={query} onChange={e => {
          if (profilePage) {
            history.pushState(null, '', path())
            setView(route())
            window.scrollTo(0, 0)
          }
          setQuery(e.target.value)
        }}
        onKeyDown={e => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) setQuery('') }} />
      {owner?.header}
      {!readOnly && <>
        <Menu name="New" className="new" trigger={<><Plus size={19} /><span>New</span></>}>
          <button onClick={newBlock}><SquareDashed/>New block</button>
          <button onClick={newChannel}><Square/>New channel</button>
          {current && <button onClick={connect}><Link2/>Connect existing</button>}
        </Menu>
        <div className="separator"/>
        <Menu name="Portfolio settings" className="account" trigger={<>
          <span className="avatar">{Array.from(name)[0]?.toUpperCase()}</span>
          <span className="user">{name}</span><ChevronDown size={15}/>
        </>}>
          <button onClick={editProfile}><Pencil/>Edit portfolio</button>
          <button onClick={() => commit({ ...archive, showReferences: !preview }, () => select({}))}>
            <LayoutGrid/>{preview ? 'Hide' : 'Show'} reference images
          </button>
          <hr/>
          {import.meta.env.PROD && <button onClick={() => downloadWebsite(archive)}><FileCode2/>Export website</button>}
          <button onClick={() => downloadArchive(archive)}><Download/>Export archive</button>
          <button onClick={() => file.current?.click()}><Upload/>Import archive</button>
          {!preview && blanks > 0 && <><hr/><button onClick={() => setConfirmation({
            title: 'Remove empty blocks?', body: 'Remove all ' + blanks + ' empty blocks. Your work and channels will stay in place.',
            action: 'Remove', confirm: () => commit({ ...archive, items: items.filter(i => !isEmptySlot(i)) })
          })}><Trash2/>Remove empty blocks</button></>}
        </Menu>
        <input type="file" ref={file} hidden accept=".json,application/json" onChange={load}/>
      </>}
    </header>
    <main className={current ? 'channel-page' : 'index-page'}>
      {!current ? <div className="project-index">
        <IndexHeading archive={archive} collection={profilePage ?? collection} reset={resetIndex}/>
        {profilePage ? <Cv contactOnly={profilePage === 'contact'} archive={archive} projects={collections.projects.filter(isBlock)}
          openProject={(project, english) => { setViewerEnglish(english); show(project) }}/> :
          <ProjectIndex archive={archive} collections={collections} collection={collection} indexItems={scoped} reset={resetIndex}
            selection={selection} select={select} list={list} setList={setList} />}
      </div> : <>
        <div className="intro">
          <div className="heading">
            <h1>
              <button onClick={() => go()}>{title}</button>
              <span className="slash">/</span>
              <strong>{current.title}</strong>
            </h1>
            {!readOnly && channelSource && isChannel(channelSource) && <Menu name="More options" className="more" trigger={<Ellipsis size={21}/>}>
                <button onClick={() => setEditor({ type: 'channel', item: channelSource })}><Pencil/>Edit channel</button>
                <button onClick={newBlock}><Plus/>Add block</button>
                <button onClick={connect}><Link2/>Connect existing</button>
                <hr/>
                <button className="danger" onClick={() => askRemove(channelSource)}><Trash2/>Delete channel</button>
            </Menu>}
          </div>
          {current.projectDate && <ProjectDate date={current.projectDate} />}
          {current !== channelSource && <ReferenceCredit item={current} />}
          {current.description && <p>{current.description}</p>}
        </div>
        <div className="toolbar">
          <nav aria-label="Filter archive">
            {filters.map(f => <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                {f}<sup>{groups[f].length}</sup>
              </button>)}
          </nav>
          <div className="tools">
            {sort}
            <div className="separator"/>
            <button className="icon" aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}>
              <LayoutGrid size={20} fill={list ? 'none' : 'currentColor'} />
            </button>
            <button className="icon" aria-label="List view" aria-pressed={list} onClick={() => setList(true)}>
              <List size={21}/>
            </button>
          </div>
        </div>
      </>}
      {profilePage ? null : !current && list ? <ProjectTable collection={collection} items={visible} open={open} sort={sort} actions={owner?.actions}/> :
      <section className={list ? 'collection list' : 'collection grid'} aria-label="Portfolio items">
        {visible.map(item => {
          const contents = list && isChannel(item) ? items.filter(entry => contains(entry, item)) : []
          const count = contents.length
          const unit = contents.some(isChannel) ? 'item' : 'block'
          const metadata = [item.discipline && indexField.discipline(item), item.projectDate?.slice(0, 4)].filter(Boolean).join(' · ')
          const tile = <button key={item.id} className={'tile ' + item.kind}
            onPointerEnter={() => prepareProject(item)} onFocus={() => prepareProject(item)}
            aria-label={label(item)} aria-description={metadata || undefined} onClick={() => open(item)}>
            {!list ? <ProjectCard item={item} metadata={metadata} /> : isChannel(item) ? <>
              <span className="channel-swatch" style={{ borderColor: colors[item.color] }}/>
              <span className="channel-title">{item.title}</span>
              <span className="channel-count">{count} {unit}{count === 1 ? '' : 's'}</span>
            </> : <>
              <span className="art"><BlockArt block={item}/></span>
              <span className="list-name">{label(item)}</span>
              <span className="kind">{item.type === 'placeholder' ? (isEmptySlot(item) ? 'Empty' : 'Project') : item.type}</span>
            </>}
          </button>
          return owner && !list ? <div className="managed-tile" key={item.id}>
            {tile}
            {owner.actions(item)}
          </div> : tile
        })}
      </section>}
      {!profilePage && !visible.length && <div className="empty">
        <h2>{emptyFilter ? 'No matching items' : works ? 'No works yet' : 'Nothing here yet'}</h2>
        {emptyFilter ? <button className="secondary" onClick={() => { setQuery(''); setFilter('All'); if (!current) select({}) }}>Clear filters</button> :
          !readOnly && <button className="secondary" onClick={newBlock}><Plus size={16}/>Add a block</button>}
      </div>}
    </main>
    {active && activeSource && isBlock(activeSource) && !editor && <Viewer key={active.id} block={active} blocks={sequence.includes(active) ? sequence : [active]}
      english={viewerEnglish} setEnglish={setViewerEnglish}
      credits={active.credits?.trim() || name}
      ownerActions={owner?.actions(active, true)}
      close={() => show()} navigate={show}
      isReference={active !== activeSource} readOnly={readOnly}
      edit={() => setEditor({ type: 'block', item: activeSource })} remove={() => askRemove(activeSource)}/>}
    {editor?.type === 'profile' && <ProfileEditor archive={archive} save={data => commit(data)} close={close}/>}
    {editor?.type === 'connections' && current && <ChannelContents archive={archive} channel={current}
      close={close} save={data => commit(data, () => setFilter('All'))}/>}
    {editor?.type === 'channel' && <ChannelEditor channel={editor.item} close={close} save={saveItem}
      current={current} channels={channels.filter(c => c.id !== editor.item?.id)}
      remove={editor.item && (() => askRemove(editor.item!))}/>}
    {editor?.type === 'block' && <BlockEditor block={editor.item} current={current} channels={channels}
      close={close} save={saveItem} remove={editor.item && (() => askRemove(editor.item!))}/>}
    {confirmation && <Dialog title={confirmation.title} onClose={() => setConfirmation(undefined)}>
      <p>{confirmation.body}</p>
      <div className="actions">
        <button className="secondary" onClick={() => setConfirmation(undefined)}>Cancel</button>
        <button className="primary" onClick={confirmation.confirm}>{confirmation.action}</button>
      </div>
    </Dialog>}
    {error && <Dialog title="Archive error" onClose={() => setError('')}><p role="alert">{error}</p></Dialog>}
  </>
}
