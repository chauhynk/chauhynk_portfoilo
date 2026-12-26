import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'

// ABC Areal is free for web use, but its binary must stay out of public repositories.
const directory = new URL('../src/fonts/', import.meta.url)
const target = new URL('ABCAreal.woff2', directory)
if (!existsSync(target)) {
  const font = execFileSync('curl', [
    '--fail', '--silent', '--show-error', '--location', '--max-time', '30', '--retry', '2',
    'https://www.are.na/_next/static/media/cc9a2c167fae16fc-s.p.woff2',
  ])
  const expected = '989803c5b5bec3cd4b11dc5dc94879eee40ce04c714ac5222070917da1e2eec7'
  if (createHash('sha256').update(font).digest('hex') !== expected) {
    throw new Error('Unexpected ABC Areal webfont. Check the source before deploying.')
  }
  await mkdir(directory, { recursive: true })
  await writeFile(target, font, { flag: 'wx' })
}
