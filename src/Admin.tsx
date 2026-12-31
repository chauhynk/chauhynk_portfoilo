import { CvFields, readCv } from './CvFields'
import { Fragment, useEffect, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronDown, Ellipsis, FileText, LogOut, MoveVertical, Pencil, Plus, Trash2, X } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import { bucket, configured, connect, imageUrl, publish, publishedArchive, readSite, type Project, type Site, type Snapshot, url } from './backend'
import { imageTypes, isBlock, label, type Item } from './archive'
import { checkPdf, renderPreview } from './pdf'
import { retainedPreviews } from './pdfPreview'
import { checkVideo, isPdf, isVideo, mediaSizeLimit, videoTypes } from './media'
import { projectEnglish } from './projectText'
import { parseLinks, videoLink } from './projectLinks'
import { collectionPath, moveProject, sameDateGroup, type Collection } from './collections'
import { App } from './App'
import { GapPicker } from './GapPicker'
import { defaultMediaGap, gapChoice, mediaSpacing, type GapChoice } from './mediaSpacing'
import { CategoryPicker } from './CategoryPicker'
import { categoriesOf, categoryNames, uniqueCategories } from './categories'
import { disciplines } from './references'
import { Dialog, Menu } from './ui'
import setupSql from '../supabase/setup.sql?raw'
import './admin.css'

const initialSite: Site = { name: 'Yun Chanhyeok', title: 'Projects', description: '', cv: '', projects: [] }
const home = new URL(location.pathname.endsWith('/') ? '../' : './', location.href).href
const client = configured && /\/admin\/?$/.test(location.pathname) ? connect(true) : null
const dashboard = url ? 'https://supabase.com/dashboard/project/' + new URL(url).hostname.split('.')[0] : 'https://supabase.com/dashboard'

function Setup() {
  const [uid, setUid] = useState('')
  const [copied, setCopied] = useState(false)
  const valid = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(uid)
  const sql = valid ? setupSql.replace('OWNER_USER_ID', uid) : ''
  return <section className="admin-panel">
    <h2>Supabase setup</h2>
    <p>최초 한 번만 설정하면 됩니다. 비밀번호나 비밀 키는 여기에 입력하지 마세요.</p>
    <ol>
      <li><a href={configured ? dashboard + '/auth/users' : dashboard} target="_blank" rel="noreferrer">Supabase</a> 프로젝트의 Authentication → Users → Add user → Create new user에서 관리자 계정을 만들고 Auto Confirm User를 선택하세요.</li>
      <li>해당 사용자의 UID를 복사해서 아래에 붙여넣으세요.</li>
    </ol>
    <form onSubmit={async e => {
      e.preventDefault()
      if (!valid) return
      try { await navigator.clipboard.writeText(sql); setCopied(true) }
      catch { document.querySelector<HTMLTextAreaElement>('#setup-sql')?.select() }
    }}>
      <label>Admin UID<input value={uid} autoComplete="off" onChange={e => {setUid(e.target.value.trim()); setCopied(false)}} placeholder="User UID" /></label>
      <button disabled={!valid} className="publish">{copied ? 'SQL 복사 완료' : '설정 SQL 복사'}</button>
      {valid && <details><summary>SQL 확인</summary><textarea id="setup-sql" rows={7} readOnly value={sql}/></details>}
    </form>
    <p>복사한 내용을 <a target="_blank" rel="noreferrer" href={configured ? dashboard + '/sql/new' : dashboard}>SQL Editor</a>의 새 쿼리에 붙여넣고 Run을 누르세요.</p>
    {!configured && <p>아직 프로젝트가 연결되지 않았습니다. 연결에 필요한 공개 정보는 Project URL과 Publishable key입니다.</p>}
    {configured && <button className="secondary" onClick={() => location.reload()}>연결 다시 확인</button>}
  </section>
}

export function Admin() {
  const [ready, setReady] = useState<'loading' | 'setup' | 'login' | 'owner' | 'offline'>(client ? 'loading' : 'setup')
  const [initial, setInitial] = useState<Snapshot>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    document.title = 'Portfolio / Admin'
    if (!client) return
    const db = client
    let current = true
    async function check() {
      try {
        const snapshot = await readSite(db)
        const { data } = await db.auth.getSession()
        if (!current) return
        if (!data.session) { setReady('login'); return }
        const owner = await db.from('portfolio_admin').select('user_id').eq('user_id', data.session.user.id).maybeSingle()
        if (!current) return
        if (owner.error) throw owner.error
        if (!owner.data) {
          await db.auth.signOut({ scope: 'local' })
          setError('관리자 권한이 없는 계정입니다.')
          setReady('login')
          return
        }
        setInitial(snapshot)
        setReady('owner')
      } catch (e) {
        if (current) setReady((e as {code?: string}).code === 'PGRST205' ? 'setup' : 'offline')
      }
    }
    void check()
    const {data: {subscription}} = db.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT') { setInitial(undefined); setReady('login') }
      if (event === 'SIGNED_IN') setTimeout(() => { if (current) void check() }, 0)
    })
    return () => { current = false; subscription.unsubscribe() }
  }, [])
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!client || busy) return
    const data = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    try {
      const result = await client.auth.signInWithPassword({email: String(data.get('email')).trim(), password: String(data.get('password'))})
      if (result.error) setError('로그인하지 못했습니다. 관리자 이메일과 비밀번호를 확인하세요.')
    } catch { setError('연결에 실패했습니다. 다시 시도하세요.') }
    finally { setBusy(false) }
  }
  if (client && ready === 'owner' && initial) return <ManagedPortfolio db={client} initial={initial}/>
  return <div className="admin">
    <header><strong>Portfolio <span>/</span> Admin</strong>
      <a href={home} target="_blank" rel="noreferrer">View site <ArrowUpRight size={15}/></a>
    </header>
    {ready === 'loading' && <div className="empty">Connecting…</div>}
    {ready === 'offline' && <div className="empty"><p>Supabase 연결을 확인해 주세요.</p><button className="secondary" onClick={() => location.reload()}>Retry</button></div>}
    {ready === 'setup' && <Setup/>}
    {ready === 'login' && <section className="admin-panel">
      <h2>Sign in</h2>
      <form onSubmit={login}>
        <label>Email<input type="email" name="email" autoComplete="username" required /></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
        {error && <p role="alert">{error}</p>}
        <button className="publish" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>}
  </div>
}

type MediaFile = File | string
function mediaEntry(file: MediaFile, gap?: number | null, book = false) {
  return { file, book, gap: gap == null ? null : gapChoice(gap) }
}
function reorder<T>(list: T[], index: number, delta: number) {
  const result = list.slice()
  const [entry] = result.splice(index, 1)
  result.splice(index + delta, 0, entry)
  return result
}

function MediaPreview({ file }: { file: MediaFile }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    if (typeof file === 'string') return
    const objectUrl = URL.createObjectURL(file)
    setSrc(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])
  const url = typeof file === 'string' ? imageUrl(file) : src
  return isVideo(file)
    ? <video muted playsInline preload="metadata" src={url ? url + '#t=0.001' : undefined}/>
    : <img alt="" src={url || undefined}/>
}

function Order({ index, length, move }: {index: number, length: number, move: (delta: number) => void}) {
  return <>
    <button type="button" className="icon" aria-label="Move up" disabled={!index} onClick={() => move(-1)}><ArrowUp size={16}/></button>
    <button type="button" className="icon" aria-label="Move down" disabled={index === length - 1} onClick={() => move(1)}><ArrowDown size={16}/></button>
  </>
}

type Draft = Omit<Project, 'cover' | 'images'> & { cover: MediaFile, images: MediaFile[] }
function ProjectForm({ project, categories, collection, setCollection, save }: {
  collection: Collection, setCollection: (value: Collection) => void
  project?: Project, categories: string[], save: (draft: Draft) => void
}) {
  const work = collection === 'works'
  const english = project && projectEnglish(project)
  const [selectedCategories, setSelectedCategories] = useState(() => project ? categoryNames(project) : [])
  const [translations, setTranslations] = useState(() =>
    new Map(project ? categoriesOf(project).map(c => [c.name, c.english ?? '']) : []))
  const [cover, setCover] = useState<MediaFile | undefined>(project?.cover)
  const [defaultGap, setDefaultGap] = useState(() => gapChoice(project?.mediaSpacing?.defaultGap ?? defaultMediaGap))
  const [media, setMedia] = useState(() => project?.images.map((file, i) =>
    mediaEntry(file, project.mediaSpacing?.before?.[i], project.bookIndexes?.includes(i))) ?? [])
  const [videoUrl, setVideoUrl] = useState('')
  const [videoError, setVideoError] = useState('')
  function withVideo() {
    const link = videoLink(videoUrl)
    if (!link) {
      setVideoError('YouTube 또는 Vimeo 영상 주소를 입력하세요.')
      return
    }
    if (media.some(entry => entry.file === link.href)) {
      setVideoError('이미 추가된 영상입니다. 화살표로 위치를 바꿀 수 있어요.')
      return
    }
    return [...media, mediaEntry(link.href)]
  }
  function addVideo() {
    const next = withVideo()
    if (!next) return
    setMedia(next)
    setVideoUrl('')
    setVideoError('')
  }
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  async function add(files: File[], multiple: boolean) {
    if (!files.length || reading) return
    setReading(true)
    setError('')
    try {
      for (const file of files) {
        if (file.size > mediaSizeLimit(file)) throw new Error()
        if (multiple && isPdf(file)) {
          try { await checkPdf(file) }
          catch { return setError('PDF를 열 수 없습니다. 암호가 없고 손상되지 않은 PDF인지 확인하세요.') }
        } else if (multiple && isVideo(file)) await checkVideo(file)
        else {
          if (!imageTypes.includes(file.type)) throw new Error()
          const bitmap = await createImageBitmap(file)
          bitmap.close()
        }
      }
      if (multiple) setMedia(old => [...old, ...files.map(file => mediaEntry(file))])
      else setCover(files[0])
    } catch {
      setError(multiple ? 'PDF는 50MB, 이미지·GIF·MP4·WebM은 20MB 이하의 파일을 선택하세요.'
        : '파일당 20MB 이하의 JPG, PNG, WEBP, GIF, AVIF 이미지를 선택하세요.')
    }
    finally { setReading(false) }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!cover) return setError('대표 이미지를 선택하세요.')
    const ordered = videoUrl.trim() ? withVideo() : media
    if (!ordered) return
    const data = new FormData(e.currentTarget)
    const field = (name: string) => String(data.get(name)).trim()
    const pending = field('newCategory')
    if (pending) return setError('새 카테고리 옆의 + 버튼을 눌러 추가하거나 입력한 이름을 지워주세요.')
    const [discipline, ...others] = selectedCategories
    if (!discipline) return setError('카테고리를 한 개 이상 선택하세요.')
    const additionalCategories = others.map(name => ({ name, english: translations.get(name)?.trim() || undefined }))
    if (!field('title')) return setError('제목을 입력하세요.')
    if (!work && !field('description')) return setError('설명을 입력하세요.')
    let links: string[]
    try { links = parseLinks(String(data.get('links') ?? '')) }
    catch (err) { return setError((err as Error).message) }
    setError('')
    const translation = {
      title: field('titleEn'), description: field('descriptionEn'),
      discipline: translations.get(discipline)?.trim() ?? '', credits: field('creditsEn'),
    }
    save({collection, english: translation, id: project?.id ?? crypto.randomUUID(), title: field('title'), description: field('description'),
      projectDate: field('date'), discipline, additionalCategories, credits: field('credits'), links, cover,
      bookIndexes: ordered.flatMap((entry, i) => entry.book ? [i] : []),
      images: ordered.map(entry => entry.file), mediaSpacing: mediaSpacing(defaultGap, ordered)})
  }
  return <form onSubmit={submit}>
    <label>Collection
      <select name="collection" value={collection} onChange={e => setCollection(e.target.value === 'works' ? 'works' : 'projects')}>
        <option value="projects">Projects</option>
        <option value="works">Works</option>
      </select>
    </label>
    <label>Title<input name="title" defaultValue={project?.title} required maxLength={160}/></label>
    <div className="project-fields">
      <CategoryPicker options={categories} selected={selectedCategories} onChange={setSelectedCategories}/>
      <label>Added<input name="date" type="date" defaultValue={project?.projectDate ?? new Date().toLocaleDateString('sv-SE')} required max="9999-12-31"/></label>
    </div>
    <label>{work ? 'Artwork / Thumbnail' : 'Thumbnail'}
      <span className="upload-area">{cover && <MediaPreview file={cover}/>} {cover ? 'Replace image' : '+ Choose image'}
        <input aria-label="Thumbnail" type="file" accept={imageTypes.join(',')} disabled={reading}
          onChange={e => { void add(Array.from(e.target.files ?? []), false); e.target.value = '' }}/>
      </span>
    </label>
    <label>{work ? 'Work media (optional)' : 'Project media'}
      <span className="upload-area">+ Add images, GIFs, PDFs or videos
        <input aria-label={work ? 'Work media' : 'Project media'} type="file" multiple accept={[...imageTypes, ...videoTypes, 'application/pdf'].join(',')} disabled={reading}
          onChange={e => { void add(Array.from(e.target.files ?? []), true); e.target.value = '' }}/>
      </span>
    </label>
    <div>
      <p className="media-limits">PDF up to 50 MB · Images and videos up to 20 MB each</p>
      <div className="video-entry">
        <input value={videoUrl} inputMode="url" autoCapitalize="none" spellCheck={false}
          aria-label="YouTube or Vimeo URL" placeholder="YouTube or Vimeo URL"
          onChange={e => { setVideoUrl(e.target.value); setVideoError('') }}
          onKeyDown={e => {
            if (e.key === 'Enter') { e.preventDefault(); addVideo() }
          }}/>
        <button type="button" className="secondary" onClick={addVideo} disabled={reading || !videoUrl.trim()}>+ Add video</button>
      </div>
      {videoError && <p role="alert">{videoError}</p>}
    </div>
    {media.length > 0 && <div className="media-list">
      {media.length > 1 && <div className="gap-default">
        <strong>Default gap</strong>
        <GapPicker label="Default gap" value={defaultGap} change={choice => setDefaultGap(choice ?? defaultMediaGap)}/>
        <button type="button" disabled={!media.some(entry => entry.gap !== null)}
          onClick={() => setMedia(media.map(entry => ({ ...entry, gap: null })))}>Apply to all</button>
      </div>}
      {media.map(({file, gap, book}, i) => {
        const link = typeof file === 'string' ? videoLink(file) : undefined
        return <Fragment key={i}>
          {i > 0 && <div className="gap-between">
            <MoveVertical size={14} aria-hidden="true"/>
            <GapPicker label={'Gap between ' + i + ' and ' + (i + 1)} value={gap} inherited={defaultGap}
              change={choice => setMedia(media.map((entry, j) => j === i ? { ...entry, gap: choice } : entry))}/>
          </div>}
          <div className="admin-row">
            {link ? <>
              {link.poster && <img src={link.poster} alt=""/>}
              <span>{i+1} · {link.provider}<a href={link.href} target="_blank" rel="noopener noreferrer">{link.href}</a></span>
            </> : isPdf(file) ? <>
              <FileText size={24} aria-hidden="true"/>
              <span>{i+1} · PDF{typeof file !== 'string' && ' · ' + file.name}</span>
              <select className="pdf-mode" aria-label={'PDF ' + (i+1) + ' display mode'} value={book ? 'book' : 'scroll'}
                onChange={e => setMedia(media.map((entry, j) => j === i ? { ...entry, book: e.target.value === 'book' } : entry))}>
                <option value="scroll">Scroll</option>
                <option value="book">Book</option>
              </select>
            </> : <><MediaPreview file={file}/><span>{i+1}{isVideo(file) && ' · Video'}</span></>}
            <Order index={i} length={media.length} move={d=>setMedia(reorder(media,i,d))}/>
            <button type="button" className="icon" aria-label={link || isVideo(file) ? 'Remove video' : isPdf(file) ? 'Remove PDF' : 'Remove image'} onClick={()=>setMedia(media.filter((_,j)=>i!==j))}><X size={16}/></button>
          </div>
          {book && <p className="media-limits">첫 페이지가 표지입니다. 한 페이지짜리 PDF는 스크롤로 표시됩니다.</p>}
        </Fragment>
      })}
    </div>}
    <label>{work ? 'Description (optional)' : 'Description'}<textarea name="description" defaultValue={project?.description} rows={4} required={!work} /></label>
    <label>Credits<textarea name="credits" defaultValue={project?.credits} placeholder="One name and role per line" rows={2}/></label>
    <details className="translation-fields">
      <summary>English (optional)</summary>
      <label>Title (EN)<input name="titleEn" defaultValue={english?.title} maxLength={160}/></label>
      <label>Description (EN)<textarea name="descriptionEn" defaultValue={english?.description} rows={6}/></label>
      {selectedCategories.map(name => <label key={name}>Category (EN) · {name}
        <input name="disciplineEn" value={translations.get(name) ?? ''} placeholder={name} maxLength={60}
          onChange={e => setTranslations(new Map(translations).set(name, e.target.value))}/>
      </label>)}
      <label>Credits (EN)<textarea name="creditsEn" defaultValue={english?.credits} rows={2}/></label>
    </details>
    <label>Links<textarea name="links" defaultValue={project?.links?.join('\n')} rows={2}
      placeholder="YouTube, Vimeo or website · One URL per line" inputMode="url" autoCapitalize="none" spellCheck={false}/></label>
    {error && <p role="alert">{error}</p>}
    <button className="publish" disabled={reading}>{reading ? 'Reading files…' : work ? 'Publish work' : 'Publish project'}</button>
  </form>
}

function ManagedPortfolio({db, initial}: {db: SupabaseClient, initial: Snapshot}) {
  const [state, setState] = useState(initial)
  const [dialog, setDialog] = useState<'new' | 'profile' | 'delete' | 'edit' | 'reference'>()
  const [reference, setReference] = useState<Item>()
  const [reset, setReset] = useState(0)
  const [collection, setCollection] = useState<Collection>('projects')
  const [selected, setSelected] = useState<Project>()
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const archive = publishedArchive(state.site)
  const preview = archive.showReferences
  const site = preview ? initialSite : state.site ?? initialSite
  const categories = uniqueCategories([...disciplines, ...(site.customCategories ?? []), ...site.projects.flatMap(categoryNames)])
  useEffect(() => {
    if (!status) return
    const timer = window.setTimeout(() => setStatus(''), 4000)
    return () => window.clearTimeout(timer)
  }, [status])
  const files = db.storage.from(bucket)
  function open(type: typeof dialog, project?: Project) {
    if (busy) return
    setDialog(type)
    setSelected(project)
    setCollection(project ? project.collection ?? 'projects' : location.hash === '#/works' ? 'works' : 'projects')
    setError('')
    setStatus('')
  }
  const needsPreview = (project: Project) => project.images.some(path => isPdf(path) && !project.pdfPreviews?.[path])
  async function commit(next: Site, draft?: Draft, optimize = false) {
    if (busy) return
    setError('')
    setStatus('')
    setBusy('Publishing…')
    const uploaded: string[] = []
    let publishing = false
    try {
      async function upload(file: MediaFile) {
        if (typeof file === 'string') return file
        setBusy('Uploading ' + file.name)
        const path = crypto.randomUUID() + '.' + file.type.split('/')[1]
        const {error} = await files.upload(path, file, {upsert:false, contentType:file.type})
        if (error && isPdf(file)) throw new Error('PDF 업로드에 실패했습니다. 저장소의 application/pdf 허용 설정과 50MB 제한을 확인하세요.')
        if (error) throw new Error(isVideo(file)
          ? '영상 업로드에 실패했습니다. 저장소의 MP4·WebM 허용 설정과 20MB 용량 제한을 확인하세요.'
          : '이미지 업로드에 실패했습니다. 파일 크기와 저장소 권한을 확인하세요.')
        uploaded.push(path)
        return path
      }
      let incomplete = false
      async function addPreviews(project: Project, sources?: MediaFile[]) {
        const pdfPreviews = retainedPreviews(project.images, project.pdfPreviews)
        for (const [i, path] of project.images.entries()) {
          if (!isPdf(path) || pdfPreviews[path]) continue
          setBusy('Preparing PDF ' + (i + 1) + '/' + project.images.length + '…')
          try {
            const source = sources?.[i]
            const { file, ratio } = await renderPreview(source instanceof File ? source : imageUrl(path))
            pdfPreviews[path] = { image: await upload(file), ratio }
          } catch {
            // A preview is optional. Keep the original PDF available for a later retry.
            incomplete = true
          }
        }
        return { ...project, pdfPreviews }
      }
      if (optimize) {
        const projects = []
        for (const project of next.projects) projects.push(needsPreview(project) ? await addPreviews(project) : project)
        next = { ...next, projects }
      }
      if (draft) {
        const images: string[] = []
        const cover = await upload(draft.cover)
        for (const file of draft.images) images.push(await upload(file))
        const project = await addPreviews({ ...draft, cover, images, pdfPreviews: selected?.pdfPreviews }, draft.images)
        const projects = selected
          ? site.projects.map(item => item.id === project.id ? project : item)
          : [project, ...site.projects]
        next = { ...site, projects }
        const added = categoryNames(project).filter(name => !categories.includes(name))
        if (added.length) next.customCategories = [...(site.customCategories ?? []), ...added]
      }
      publishing = true
      setBusy('Publishing…')
      const saved = await publish(db, state, next)
      const moved = draft && selected && draft.collection !== (selected.collection ?? 'projects')
      if (dialog === 'new' || moved || (preview && !next.hiddenReferences)) {
        history.replaceState(null, '', collectionPath(draft?.collection ?? 'projects'))
        setReset(value => value + 1)
        window.scrollTo(0, 0)
      }
      setState(saved)
      setDialog(undefined)
      setStatus(incomplete ? '일부 미리보기 생성 실패. Admin에서 다시 시도해 주세요.' : optimize ? 'PDF previews ready' : 'Published')
      const paths = (s: Site) => s.projects.flatMap(p => [
        p.cover, ...p.images.filter(path => !path.includes('://')),
        ...Object.values(p.pdfPreviews ?? {}).map(preview => preview.image),
      ])
      const keep = new Set(paths(next))
      const unused = paths(site).filter(path => !keep.has(path))
      if (unused.length) {
        const {error} = await files.remove(unused)
        if (error) setStatus('게시 완료. 사용하지 않는 파일은 Storage에서 확인하세요.')
      }
    } catch (e) {
      // A lost response can mean a successful commit. Never remove possibly live images.
      if (!publishing && uploaded.length) await files.remove(uploaded).catch(() => {})
      setError(e instanceof Error ? e.message : '게시하지 못했습니다. 연결을 확인하세요.')
    } finally { setBusy('') }
  }
  function actions(item: Item, detail = false) {
    const id = isBlock(item) && item.projectId ? item.projectId : item.id
    const project = site.projects.find(p => p.id === id)
    const work = project?.collection === 'works'
    const peers = project ? site.projects.filter(p => sameDateGroup(p, project)) : []
    function move(delta: -1 | 1) {
      const projects = project && moveProject(site.projects, project, delta)
      if (projects) void commit({ ...site, projects })
    }
    if (!project && !preview) return null
    const remove = () => {
      if (project) open('delete', project)
      else { setReference(item); open('reference') }
    }
    const buttons = <>
      {project && <button className={detail ? 'secondary' : ''} disabled={!!busy} onClick={() => open('edit',project)}>
        <Pencil size={15}/>{work ? 'Edit work' : 'Edit project'}
      </button>}
      {!detail && project && peers.length > 1 && <>
        <button disabled={!!busy || project === peers[0]} onClick={() => move(-1)}><ArrowUp/>Move up</button>
        <button disabled={!!busy || project === peers.at(-1)} onClick={() => move(1)}><ArrowDown/>Move down</button>
      </>}
      <button className={detail ? 'secondary danger' : 'danger'} disabled={!!busy} onClick={remove}>
        <Trash2 size={15}/>{project ? work ? 'Delete work' : 'Delete project' : 'Remove reference'}
      </button>
    </>
    return detail ? <div className="edit-actions">{buttons}</div> :
      <Menu name={'Manage ' + label(item)} className="project-menu" trigger={<Ellipsis size={19}/>}>{buttons}</Menu>
  }
  const header = <>
    {(status || (busy && !dialog)) && <span className="publish-status" role="status">{busy || status}</span>}
    <Menu name="Admin" className="owner-menu" trigger={<>Admin <ChevronDown size={14}/></>}>
      {site.projects.some(needsPreview) && <button disabled={!!busy} onClick={() => void commit(site, undefined, true)}>
        <FileText/>Optimize PDFs
      </button>}
      <button onClick={() => open('profile')}><Pencil/>About & CV</button>
      <button onClick={() => window.open(home, '_blank', 'noopener,noreferrer')}><ArrowUpRight/>View site</button>
      <button disabled={!!busy} onClick={() => db.auth.signOut({ scope: 'local' })}><LogOut/>Sign out</button>
    </Menu>
    <button className="trigger new-project" aria-label="New" aria-haspopup="dialog" disabled={!!busy} onClick={() => open('new')}><Plus size={17}/><span>New</span></button>
  </>
  const noun = collection === 'works' ? 'work' : 'project'
  const title = dialog === 'profile' ? 'About & CV' : dialog === 'delete' ? 'Delete ' + noun + '?' :
    dialog === 'reference' ? 'Remove reference?' : (dialog === 'edit' ? 'Edit ' : 'New ') + noun
  return <>
    <App key={reset} readOnly initial={archive} owner={{header, actions}}/>
    <div className="admin">
      {!dialog && error && <Dialog title="Publish error" onClose={() => setError('')}><p role="alert">{error}</p></Dialog>}
      {dialog && <Dialog title={title} className="admin-dialog" onClose={() => open(undefined)}>
        {preview && dialog !== 'reference' && <p className="preview-warning">처음 게시하면 참고 이미지가 모두 사라지고 직접 등록한 내용만 공개됩니다.</p>}
        <fieldset disabled={!!busy}>
          {dialog === 'profile' ? <form onSubmit={e=>{
            e.preventDefault()
            const data = new FormData(e.currentTarget)
            const value = (n: string) => String(data.get(n)).trim()
            void commit({...site,name:value('name'),description:value('description'),...readCv(data)})
          }}>
            <label>Name<input name="name" defaultValue={site.name} required pattern=".*\S.*" maxLength={60}/></label>
            <label>Portfolio introduction<textarea name="description" defaultValue={site.description} rows={3}/></label>
            <CvFields profile={archive}/>
            <button className="publish">Publish changes</button>
          </form> : dialog === 'reference' && reference ? <>
            <p>‘{label(reference)}’ 참고 이미지를 공개 포트폴리오에서 제외합니다.</p>
            <div className="actions">
              <button className="secondary" onClick={()=>open(undefined)}>Cancel</button>
              <button className="publish" onClick={() => commit({...site,
                hiddenReferences: [...(state.site?.hiddenReferences ?? []), reference.id]})}>Remove</button>
            </div>
          </> : dialog === 'delete' ? <>
            <p>‘{selected?.title}’ 작업과 업로드한 파일을 삭제합니다. 이 작업은 되돌릴 수 없습니다.</p>
            <div className="actions">
              <button className="secondary" onClick={()=>open(undefined)}>Cancel</button>
              <button className="publish" onClick={()=>commit({...site,projects:site.projects.filter(p=>p.id!==selected?.id)})}>Delete</button>
            </div>
          </> : <ProjectForm collection={collection} setCollection={setCollection} project={selected} categories={categories} save={draft=>commit(site,draft)}/>}
        </fieldset>
        {busy && <p role="status">{busy}</p>}
        {error && <p role="alert">{error}</p>}
      </Dialog>}
    </div>
  </>
}
