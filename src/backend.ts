import type { MediaSpacing } from './mediaSpacing'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Category } from './categories'
import type { PdfPreviews } from './pdfPreview'
import type { ProjectText } from './projectText'
import type { Collection } from './collections'
import { videoLink } from './projectLinks'
import { emptyArchive, type Archive, type Block } from './archive'

// Only the browser-safe project URL and publishable key belong here.
export const url = import.meta.env.VITE_SUPABASE_URL || ''
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
export const configured = Boolean(url && key)
export const bucket = 'portfolio-images'
export function connect(admin: boolean) {
  if (!key.startsWith('sb_publishable_')) throw new Error('A Supabase publishable key is required.')
  return createClient(url, key, {
    auth: { persistSession: admin, autoRefreshToken: admin, detectSessionInUrl: false,
      storageKey: admin ? 'portfolio-admin' : 'portfolio-public' },
  })
}

export type Project = {
  collection?: Collection
  english?: ProjectText
  id: string
  title: string
  description: string
  discipline: string
  additionalCategories?: Category[]
  projectDate: string
  credits: string
  links?: string[]
  cover: string
  bookIndexes?: number[]
  mediaSpacing?: MediaSpacing
  pdfPreviews?: PdfPreviews
  images: string[] // Ordered storage paths and YouTube/Vimeo URLs
}
export type Site = Pick<Archive, 'name' | 'title' | 'description' | 'cv' | 'cvDetails'> & {
  projects: Project[]
  hiddenReferences?: string[]
  customCategories?: string[]
}
export type Snapshot = { revision: number, site: Site | null }

export async function readSite(client: SupabaseClient) {
  const { data, error } = await client.from('portfolio_live').select('site,revision').eq('id', 1).single<Snapshot>()
  if (error) throw error
  return data
}

export function imageUrl(path: string) {
  return url + '/storage/v1/object/public/' + bucket + '/' + path
}

export function publishedArchive(site: Site | null): Archive {
  if (!site || (site.hiddenReferences && !site.projects.length)) {
    const demo = emptyArchive()
    demo.description = 'Reference images for layout preview. Open each project to see the original creator and source.'
    demo.items = demo.items.filter(item => !site?.hiddenReferences?.includes(item.id))
    return demo
  }
  const { projects, ...profile } = site
  const items = projects.flatMap(({ cover, images, pdfPreviews, ...meta }) => {
    const previews = Object.fromEntries(Object.entries(pdfPreviews ?? {}).map(([path, preview]) =>
      [imageUrl(path), { ...preview, image: imageUrl(preview.image) }]))
    const gallery = (images.length ? images : [cover]).map(path => videoLink(path) ?? imageUrl(path))
    const project: Block = { ...meta, pdfPreviews: previews, kind: 'block', type: 'image', channels: [], content: imageUrl(cover), gallery }
    return [project, ...gallery.map((entry, i) => ({
      ...project, id: meta.id + '_' + i, projectId: meta.id, gallery: undefined,
      bookIndexes: meta.bookIndexes?.includes(i) ? [0] : undefined,
      content: typeof entry === 'string' ? entry : entry.poster ?? project.content,
      embeddedVideo: typeof entry === 'string' ? undefined : entry,
    }))]
  })
  return { ...profile, items }
}

export async function publish(client: SupabaseClient, previous: Snapshot, site: Site) {
  const revision = previous.revision + 1
  const { data, error } = await client.from('portfolio_live')
    .update({ site, revision }).eq('id', 1).eq('revision', previous.revision)
    .select('revision').maybeSingle()
  if (error) throw new Error('게시 결과를 확인할 수 없습니다. 새로고침해서 최신 상태를 확인하세요.')
  if (!data) throw new Error('다른 창에서 수정했거나 권한이 변경됐습니다. 새로고침 후 다시 시도하세요.')
  return { site, revision }
}
