import { useEffect, type PointerEvent, type ReactNode } from 'react'
import { indexField, matchesIndex, type Selection, isEmptySlot, label, type Archive, type Item } from './archive'
import { categoryNames } from './categories'
import { collectionPath, type Collection } from './collections'
import { prepareProject, ProjectThumbnail } from './ui'

export function IndexHeading({ archive, collection, reset }: {
  archive: Archive, collection: Collection | 'cv' | 'contact', reset: () => void
}) {
  return <h1>
    <a href="#/" onClick={reset}>{archive.name}</a>
    <span className="slash">/</span>
    <a className="index-link" href="#/" aria-current={collection === 'projects' ? 'page' : undefined} onClick={reset}>{archive.title}</a>
    <span aria-hidden="true" className="index-dot">·</span>
    <a className="index-link about-link" href="#/cv" aria-current={collection === 'cv' ? 'page' : undefined}>About</a>
    <span aria-hidden="true" className="index-dot">·</span>
    <a className="index-link" href="#/contact" aria-current={collection === 'contact' ? 'page' : undefined}>Contact</a>
  </h1>
}

type IndexProps = {
  archive: Archive
  collections: Record<Collection, Item[]>
  collection: Collection
  reset: () => void
  indexItems: Item[]
  selection: Selection
  select: (next: Selection) => void
  list: boolean
  setList: (list: boolean) => void
}

export function ProjectIndex({ archive, collections, collection, reset, indexItems, selection, select, list, setList }: IndexProps) {
  // Counts reflect the other filters, so each option shows how many items it would reveal.
  const projects = collections[collection].filter(i => !isEmptySlot(i))
  const results = indexItems.filter(i => !isEmptySlot(i))
  const categories = [...new Set(projects.flatMap(categoryNames))]
  // The last project in the selected category may be moved or deleted in another tab.
  useEffect(() => {
    if (selection.discipline && !categories.includes(selection.discipline)) {
      select({ ...selection, discipline: undefined })
    }
  }, [categories, selection, select])
  const years = [...new Set(projects.filter(i => i.projectDate).map(indexField.year))].sort().reverse()
  if (projects.some(i => !i.projectDate)) years.push('Undated')

  function options(key: 'discipline' | 'year', all: string, values: string[]) {
    const pool = results.filter(item => matchesIndex(item, { ...selection, [key]: undefined }))
    return [undefined, ...values].map(value => {
      const count = value ? pool.filter(item => matchesIndex(item, { [key]: value })).length : pool.length
      const active = selection[key] === value
      return <button key={value ?? ''} aria-pressed={active}
        onClick={() => select({ ...selection, [key]: active ? undefined : value })}>
        {value ?? all}<span>{count}</span>
      </button>
    })
  }

  function total(key: Collection, title: string) {
    const count = collections[key].filter(item => !isEmptySlot(item)).length
    if (key === 'works' && !count && collection !== 'works') return null
    return <a href={collectionPath(key)} aria-current={key === collection ? 'page' : undefined} onClick={reset}>
      {title}<span>{count}</span>
    </a>
  }

  return <div className="index-columns">
    <section className="index-about" aria-label="Portfolio">
      <h2>Portfolio</h2>
      {archive.description && <p>{archive.description}</p>}
      {total('projects', 'Projects')}
      {total('works', 'Works')}
    </section>
    <section aria-label="Discipline">
      <h2>Discipline</h2>
      {options('discipline', collection === 'works' ? 'All works' : 'All projects', categories)}
    </section>
    <section aria-label="Year">
      <h2>Year</h2>
      {options('year', 'All years', years)}
    </section>
    <section className="index-view" aria-label="View">
      <h2>View</h2>
      <button aria-pressed={!list} onClick={() => setList(false)}>
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M2 2h7v7H2zM11 2h7v7h-7zM2 11h7v7H2zM11 11h7v7h-7z"/></svg>
        Grid
      </button>
      <button aria-pressed={list} onClick={() => setList(true)}>
        <svg aria-hidden="true" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.8"><path d="M2 5h16M2 10h16M2 15h16"/></svg>
        Table
      </button>
    </section>
  </div>
}

function positionThumbnail({ currentTarget, clientX, pointerType }: PointerEvent<HTMLButtonElement>) {
  // The button's click target extends across the row. Only preview over its own column.
  const cell = currentTarget.getBoundingClientRect()
  if (pointerType === 'touch' || clientX >= cell.right) {
    currentTarget.style.removeProperty('--preview-size')
    return
  }
  const size = Math.min(240, Math.floor(Math.min(innerWidth, innerHeight) * .4))
  const title = currentTarget.querySelector('.table-title')!.getBoundingClientRect()
  const x = Math.min(Math.max(clientX, title.right) + 16, innerWidth - size - 8)
  // Keep the preview centered on the row, shifting only at the viewport edges.
  const y = Math.min(cell.top + (cell.height - size) / 2, innerHeight - size - 8)
  currentTarget.style.setProperty('--preview-size', size + 'px')
  currentTarget.style.setProperty('--preview-position', `translate(${x}px, ${Math.max(8, y)}px)`)
}

export function ProjectTable({ items, open, sort, actions, collection }: {
  collection: Collection
  items: Item[], open: (item: Item) => void, sort: ReactNode, actions?: (item: Item) => ReactNode
}) {
  return <table className="project-table" aria-label="Portfolio items">
    <thead><tr><th><div>{collection === 'works' ? 'Work' : 'Project'}{sort}</div></th><th>Discipline</th><th>Year</th></tr></thead>
    <tbody>{items.map(item => <tr key={item.id}>
      <td><button onPointerEnter={event => { prepareProject(item); positionThumbnail(event) }}
        onPointerMove={positionThumbnail} onPointerLeave={event => event.currentTarget.style.removeProperty('--preview-size')}
        onFocus={() => prepareProject(item)} onClick={() => open(item)}>
        <span className="thumb" aria-hidden="true"><ProjectThumbnail item={item} /></span>
        <span className="table-title">{label(item)}</span>
      </button></td>
      <td>{item.discipline ? indexField.discipline(item) : '—'}</td>
      <td><div className="row-year">{item.projectDate?.slice(0, 4) ?? '—'}{actions?.(item)}</div></td>
    </tr>)}</tbody>
  </table>
}
