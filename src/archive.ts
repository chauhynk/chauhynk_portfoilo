import type { MediaSpacing } from './mediaSpacing'
import { validCvDetails, type CvDetails } from './cvData'
import { categoryNames, categoryText, type Category } from './categories'
import type { PdfPreviews } from './pdfPreview'
import type { ProjectText } from './projectText'
import type { Collection } from './collections'
import type { VideoLink } from './projectLinks'
import { references } from './references'

export const colors = { Green: '#168449', Gray: '#606060', Blue: '#3668be', Red: '#c34137' }
export type Color = keyof typeof colors
export interface Channel {
  id: string
  kind: 'channel'
  title: string
  discipline?: string
  projectDate?: string
  cover?: string
  description: string
  color: Color
  channels: string[]
}
export interface Block {
  id: string
  kind: 'block'
  title: string
  credits?: string
  links?: string[]
  bookIndexes?: number[]
  mediaSpacing?: MediaSpacing
  pdfPreviews?: PdfPreviews
  gallery?: (string | VideoLink)[]
  embeddedVideo?: VideoLink
  projectId?: string
  collection?: Collection
  english?: ProjectText
  additionalCategories?: Category[]
  discipline?: string
  projectDate?: string
  description: string
  type: 'placeholder' | 'image' | 'text' | 'link'
  content: string
  channels: string[]
}
export type Item = Block | Channel
export interface Archive {
  name: string
  title: string
  description: string
  cv?: string
  cvDetails?: CvDetails
  items: Item[] // most recently added first
  showReferences?: boolean
}

export const isBlock = (item: Item): item is Block => item.kind === 'block'
export const isChannel = (item: Item): item is Channel => item.kind === 'channel'
export const contains = (item: Item, channel: Channel) => item.channels.includes(channel.id)
export const isEmptySlot = (item: Item) =>
  isBlock(item) && item.type === 'placeholder' && !item.title && !item.projectDate

export type Selection = { discipline?: string, year?: string }
export const indexField = {
  discipline: categoryText,
  year: (item: Item) => item.projectDate?.slice(0, 4) ?? 'Undated',
}

export function searchItems(items: Item[], query: string) {
  const terms = query.normalize().toLowerCase().match(/\S+/g)
  if (!terms) return items
  return items.filter(item => {
    if (isEmptySlot(item)) return false
    const text = [label(item), indexField.discipline(item), indexField.year(item),
      item.description, isBlock(item) ? item.credits : ''].join(' ').normalize().toLowerCase()
    return terms.every(term => text.includes(term))
  })
}

export function matchesIndex(item: Item, selection: Selection) {
  if (isEmptySlot(item)) return !selection.discipline && !selection.year
  return (!selection.discipline || categoryNames(item).includes(selection.discipline))
    && (!selection.year || indexField.year(item) === selection.year)
}

const profile = {
  name: 'Yun Chanhyeok',
  title: 'Projects',
  description: 'Independent design practice working across visual identity, printed matter and digital spaces.',
}

function upgradeProfile(archive: Archive): Archive {
  if (archive.title === 'Project index' && (archive.name === '윤찬혁' || archive.name === profile.name)) {
    return { ...archive, name: profile.name, title: profile.title }
  }
  if (archive.name === 'Chauhynk' && archive.title === 'Portfolio' && !archive.description) {
    return { ...archive, ...profile }
  }
  return archive
}

export function emptyArchive(): Archive {
  // Empty slots keep the grid usable before the first upload.
  const categories: [string, Color, number][] = [
    ['Visual Identity', 'Green', 1], ['Editorial', 'Gray', 4],
    ['Typography', 'Gray', 7], ['Photography', 'Green', 10],
    ['Web Design', 'Green', 15], ['Objects', 'Gray', 18],
  ]
  const items: Item[] = Array.from({ length: 18 }, (_, i) => ({
    id: 'slot-' + (i + 1), kind: 'block', type: 'placeholder',
    title: '', description: '', content: '', channels: ['c' + (i % categories.length)],
  }))
  categories.forEach(([title, color, position], i) => {
    items.splice(position, 0, { id: 'c' + i, kind: 'channel', title, description: '', color, channels: [] })
  })
  return { ...profile, items, showReferences: true }
}

const starterItems = emptyArchive().items
const referencesById = new Map(starterItems.map((item, index) => [item.id, {
  ...references[index], originalTitle: item.title,
}]))

export function referenceFor(item: Item) {
  return referencesById.get(item.id)
}

// Keep preview images out of the user's saved work and exported portfolio.
export function previewItem(item: Item): Item {
  const ref = referenceFor(item)
  if (!ref) return item
  const { image, title, projectDate } = ref
  const discipline = item.discipline ?? ref.discipline
  if (isChannel(item)) {
    if (item.cover || item.projectDate || item.description || item.title !== ref.originalTitle) return item
    return { ...item, cover: image, projectDate, title, discipline }
  }
  if (!isEmptySlot(item)) return item
  return { ...item, type: 'image', content: image, title, projectDate, discipline }
}

export function label(item: Item) {
  if (item.title) return item.title
  if (item.kind === 'channel') return 'Untitled channel'
  if (item.type === 'placeholder') return 'Empty block'
  if (item.type === 'text') return item.content.slice(0, 80)
  if (item.type === 'link') return new URL(item.content).hostname
  return 'Untitled image'
}

export function remove(archive: Archive, selected: Item): Archive {
  const items = archive.items.filter(item => item.id !== selected.id).map(item =>
    isChannel(selected)
      ? { ...item, channels: item.channels.filter(id => id !== selected.id) }
      : item
  )
  return { ...archive, items }
}

export function withItem(archive: Archive, item: Item) {
  const items = archive.items.some(entry => entry.id === item.id)
    ? archive.items.map(entry => entry.id === item.id ? item : entry)
    : [item, ...archive.items]
  return { ...archive, items }
}

export function validLink(value: string) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

export const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']

function isImage(value: unknown) {
  return typeof value === 'string' && imageTypes.some(type => value.startsWith('data:' + type + ';base64,'))
}

export function parseArchive(json: string): Archive {
  const data = JSON.parse(json)
  const invalid = () => { throw new Error('Choose a valid portfolio archive (.json).') }
  if (!data || typeof data.name !== 'string' || typeof data.title !== 'string' ||
    (data.cvDetails !== undefined && !validCvDetails(data.cvDetails)) ||
    (data.cv !== undefined && typeof data.cv !== 'string') ||
    typeof data.description !== 'string' || !Array.isArray(data.items)) invalid()
  const ids = new Set<string>()
  for (const item of data.items as Item[]) {
    if (!item || typeof item.id !== 'string' || !/^[\w-]+$/.test(item.id) ||
        ids.has(item.id) || typeof item.title !== 'string' || typeof item.description !== 'string') invalid()
    ids.add(item.id)
    if (item.discipline !== undefined && (typeof item.discipline !== 'string' || !item.discipline.trim() || item.discipline.length > 60)) invalid()
    if (isBlock(item) && item.additionalCategories !== undefined && (!Array.isArray(item.additionalCategories) ||
      !item.additionalCategories.every(c => typeof c?.name === 'string' && c.name.trim() && c.name.length <= 60 &&
        (c.english === undefined || (typeof c.english === 'string' && c.english.length <= 60))))) invalid()
    if (item.projectDate !== undefined && (typeof item.projectDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(item.projectDate))) invalid()
    if (!Array.isArray(item.channels) || !item.channels.every(id => typeof id === 'string' && id !== item.id)) invalid()
    if (isChannel(item)) {
      if (!Object.hasOwn(colors, item.color) || (item.cover !== undefined && !isImage(item.cover))) invalid()
    } else if (!isBlock(item) || typeof item.content !== 'string' ||
      (item.links !== undefined && (!Array.isArray(item.links) || !item.links.every(link => typeof link === 'string' && validLink(link)))) ||
      (item.credits !== undefined && typeof item.credits !== 'string') ||
      !['image', 'text', 'link', 'placeholder'].includes(item.type) ||
      (item.type === 'link' && !validLink(item.content)) ||
      (item.type === 'image' && !isImage(item.content))) invalid()
  }
  return upgradeProfile(data)
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('chauhynk-portfolio', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('archives')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function readArchive(): Promise<Archive> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const request = db.transaction('archives').objectStore('archives').get('portfolio')
    request.onsuccess = () => resolve(upgradeProfile(request.result ?? emptyArchive()))
    request.onerror = () => reject(request.error)
    db.close()
  })
}

export async function saveArchive(data: Archive): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('archives', 'readwrite')
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error)
    transaction.objectStore('archives').put(data, 'portfolio')
    db.close()
  })
}

function download(filename: string, blob: Blob) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export function downloadArchive(data: Archive) {
  download('portfolio.json', new Blob([JSON.stringify(data)], { type: 'application/json' }))
}

// The production build contains the entire app, styles and font inline.
export function downloadWebsite(data: Archive) {
  const page = document.implementation.createHTMLDocument(data.name + ' / ' + data.title)
  page.documentElement.lang = 'en'
  for (const selector of ['meta[charset]', 'meta[name="viewport"]', 'link[rel="icon"]', 'style', 'script[type="module"]']) {
    page.head.append(document.head.querySelector(selector)!.cloneNode(true))
  }
  const payload = page.createElement('script')
  payload.type = 'application/json'
  payload.id = 'portfolio'
  payload.textContent = JSON.stringify(data).replaceAll('<', '\\u003c')
  const root = page.createElement('div')
  root.id = 'root'
  page.body.append(payload, root)
  download('portfolio.html', new Blob(['<!doctype html>', page.documentElement.outerHTML], { type: 'text/html' }))
}
