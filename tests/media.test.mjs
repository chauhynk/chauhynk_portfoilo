import test from 'node:test'
import assert from 'node:assert/strict'
import { isPdf, isVideo, mediaSizeLimit } from '../src/media.ts'

test('PDF detection works before and after upload without treating images as PDFs', () => {
  assert.ok(isPdf(new File([], 'panel.pdf', { type: 'application/pdf' })))
  assert.ok(isPdf('https://example.com/portfolio-images/panel.PDF'))
  assert.ok(!isPdf('panel.pdf.jpg'))
  assert.ok(!isVideo('panel.pdf'))
})

test('only PDFs get the larger upload allowance', () => {
  for (const type of ['image/png', 'image/gif', 'video/mp4', 'video/webm', 'application/pdf']) {
    const file = new File([], 'frame', { type })
    assert.equal(mediaSizeLimit(file), (type === 'application/pdf' ? 50 : 20) * 1024 * 1024)
  }
})
