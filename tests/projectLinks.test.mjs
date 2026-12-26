import test from 'node:test'
import assert from 'node:assert/strict'
import { displayLinks, parseLinks, projectLink, videoLink } from '../src/projectLinks.ts'

test('Links are optional, accept bare domains and retain the first occurrence', () => {
  assert.deepEqual(parseLinks(' \n '), [])
  assert.deepEqual(displayLinks(), [])
  assert.deepEqual(parseLinks(' example.org \n\nhttps://example.org/\nhttp://example.org/info'), [
    'https://example.org/', 'http://example.org/info',
  ])
  for (const invalid of ['javascript:alert(1)', 'data:text/html,test', 'not a link', 'https://user:pass@example.org', 'ftp://example.org']) {
    assert.throws(() => parseLinks('example.org\n' + invalid), /2번째/)
  }
})

test('Only recognizable YouTube video URLs produce an embedded player', () => {
  for (const path of ['youtu.be/', 'www.youtube.com/watch?v=', 'm.youtube.com/shorts/', 'youtube.com/live/', 'youtube.com/embed/']) {
    const { video } = projectLink(path + '12345678_-a')
    assert.equal(video.src, 'https://www.youtube-nocookie.com/embed/12345678_-a?autoplay=1')
  }
  assert.match(projectLink('youtu.be/12345678_-a?t=42s').video.src, /start=42$/)
  assert.equal(projectLink('youtube.com/@channel').video, undefined)
  assert.equal(projectLink('youtube.com.example.org/watch?v=12345678_-a').video, undefined)
})

test('Vimeo preserves private link hashes and numbers multiple videos per provider', () => {
  const links = displayLinks(parseLinks('vimeo.com/123456/abc123\nexample.org\nplayer.vimeo.com/video/7654321?h=def456'))
  assert.deepEqual(links.map(link => link.name), ['Vimeo 1', 'example.org', 'Vimeo 2'])
  assert.match(links[0].video.src, /^https:\/\/player\.vimeo\.com\/video\/123456\?h=abc123&/)
  assert.match(links[2].video.src, /h=def456&/)
  assert.equal(links[1].video, undefined)
})

test('Project media accepts video links without treating uploads or other websites as embeds', () => {
  for (const path of ['cover.webp', 'clip.mp4', 'example.org/video', 'youtube.com/@user', 'javascript:alert(1)']) {
    assert.equal(videoLink(path), undefined)
  }
  const clip = videoLink('  youtu.be/12345678_-a?t=12  ')
  assert.equal(clip.href, 'https://youtu.be/12345678_-a?t=12')
  assert.equal(clip.poster, 'https://i.ytimg.com/vi/12345678_-a/hqdefault.jpg')
  assert.equal(clip.src, 'https://www.youtube-nocookie.com/embed/12345678_-a?autoplay=1&start=12')
  assert.equal(videoLink('vimeo.com/123456/abc123').provider, 'Vimeo')
})
