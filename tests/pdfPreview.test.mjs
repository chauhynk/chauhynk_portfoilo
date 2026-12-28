import test from 'node:test'
import assert from 'node:assert/strict'
import { previewSize, retainedPreviews } from '../src/pdfPreview.ts'

test('PDF previews preserve page proportions while keeping tall canvases bounded', () => {
  for (const [w, h] of [[1921, 18740], [1920, 1159], [600, 50000], [2400, 200], [612, 792]]) {
    const { width, height, scale } = previewSize(w, h)
    assert.ok(width > 0 && width <= 1024 && height > 0 && height <= 12000)
    assert.ok(width * height < 8_020_000)
    assert.ok(Math.abs(w * scale - width) <= 0.5 && Math.abs(h * scale - height) <= 0.5)
  }
})

test('preview files follow their PDFs when moved, and are dropped when replaced', () => {
  const first = { image: 'one.webp', ratio: .6 }
  const second = { image: 'two.webp', ratio: .1 }
  const original = { 'one.pdf': first, 'two.pdf': second }
  assert.deepEqual(retainedPreviews(['two.pdf', 'x.gif', 'one.pdf'], original), original)
  assert.deepEqual(retainedPreviews(['three.pdf', 'two.pdf'], original), { 'two.pdf': second })
  assert.deepEqual(retainedPreviews(['legacy.pdf']), {})
})
