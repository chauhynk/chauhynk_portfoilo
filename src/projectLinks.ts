// Only embed recognized video IDs on the providers' own player origins.
function videoPlayer(url: URL) {
  const host = url.hostname.replace(/^www\./, '')
  const path = url.pathname
  const params = url.searchParams
  let id: string | null | undefined
  if (host === 'youtu.be') id = path.split('/')[1]
  if (['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'].includes(host)) {
    id = path === '/watch' ? params.get('v') : path.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
  }
  if (id && /^[\w-]{11}$/.test(id)) {
    const embed = new URL('https://www.youtube-nocookie.com/embed/' + id)
    embed.searchParams.set('autoplay', '1')
    const start = params.get('t') || params.get('start')
    if (start && /^\d+s?$/.test(start)) embed.searchParams.set('start', start.replace(/s$/, ''))
    return { provider: 'YouTube', src: embed.href, poster: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' }
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const match = path.match(/^\/(?:video\/|channels\/[^/]+\/|groups\/[^/]+\/videos\/|showcase\/\d+\/video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/)
    if (match) {
      const embed = new URL('https://player.vimeo.com/video/' + match[1])
      const hash = match[2] || params.get('h')
      if (hash && /^[a-zA-Z0-9]+$/.test(hash)) embed.searchParams.set('h', hash)
      embed.searchParams.set('dnt', '1')
      embed.searchParams.set('autoplay', '1')
      return { provider: 'Vimeo', src: embed.href }
    }
  }
}

export function projectLink(value: string) {
  if (!value || /[\s\\]/.test(value)) return
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) return
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value)
    if (!url.hostname.includes('.') || url.hostname.split('.').some(part => !part) || url.username || url.password) return
    const video = videoPlayer(url)
    return { href: url.href, name: video?.provider ?? url.hostname.replace(/^www\./, ''), video }
  } catch {
    return
  }
}

export function videoLink(value: string) {
  const link = projectLink(value.trim())
  if (link?.video) return { href: link.href, ...link.video }
}

export type VideoLink = NonNullable<ReturnType<typeof videoLink>>

export function parseLinks(text: string) {
  const links = new Set<string>()
  for (const [i, line] of text.split('\n').entries()) {
    if (!line.trim()) continue
    const link = projectLink(line.trim())
    if (!link) throw new Error(`Links ${i + 1}번째 줄의 주소를 확인하세요. 한 줄에 웹 주소 하나만 입력해 주세요.`)
    links.add(link.href)
  }
  return [...links]
}

export function displayLinks(values: string[] = []) {
  const links = values.map(projectLink).filter(link => link !== undefined)
  const counts = new Map<string, number>()
  for (const { name } of links) counts.set(name, (counts.get(name) ?? 0) + 1)
  const seen = new Map<string, number>()
  return links.map(link => {
    const index = (seen.get(link.name) ?? 0) + 1
    seen.set(link.name, index)
    return counts.get(link.name) === 1 ? link : { ...link, name: link.name + ' ' + index }
  })
}
