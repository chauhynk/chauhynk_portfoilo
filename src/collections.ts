import type { Item } from './archive'
import type { Project } from './backend'

export type Collection = 'projects' | 'works'

export function collectionPath(collection: Collection) {
  return collection === 'works' ? '#/works' : '#/'
}

export function splitCollections(items: Item[]) {
  const collections: Record<Collection, Item[]> = { projects: [], works: [] }
  for (const item of items) {
    // Keep individual gallery entries available to old links, out of both indexes.
    if (item.kind === 'block' && item.projectId) continue
    const collection = item.kind === 'channel' ? 'projects'
      : item.collection ?? (item.gallery ? 'projects' : 'works')
    collections[collection].push(item)
  }
  return collections
}

// Added is stored as YYYY-MM-DD. Keep undated items last and preserve manual order on ties.
export function compareProjectDates(a: Item, b: Item, oldestFirst: boolean) {
  if (!a.projectDate || !b.projectDate) return Number(!!b.projectDate) - Number(!!a.projectDate)
  return oldestFirst ? a.projectDate.localeCompare(b.projectDate) : b.projectDate.localeCompare(a.projectDate)
}

export function sameDateGroup(a: Project, b: Project) {
  return a.projectDate === b.projectDate && (a.collection ?? 'projects') === (b.collection ?? 'projects')
}

// The two collections share a storage array. Only swap slots within a date group.
export function moveProject(projects: Project[], project: Project, delta: -1 | 1) {
  const from = projects.indexOf(project)
  if (from < 0) return
  for (let to = from + delta; to >= 0 && to < projects.length; to += delta) {
    if (!sameDateGroup(projects[to], project)) continue
    const next = projects.slice()
    next[from] = next[to]
    next[to] = project
    return next
  }
}
