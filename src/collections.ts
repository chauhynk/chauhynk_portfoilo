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

// The two collections share a storage array. Only swap slots within the active collection.
export function moveProject(projects: Project[], project: Project, delta: -1 | 1) {
  const from = projects.indexOf(project)
  if (from < 0) return
  for (let to = from + delta; to >= 0 && to < projects.length; to += delta) {
    if ((projects[to].collection ?? 'projects') !== (project.collection ?? 'projects')) continue
    const next = projects.slice()
    next[from] = next[to]
    next[to] = project
    return next
  }
}
