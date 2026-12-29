import test from 'node:test'
import assert from 'node:assert/strict'
import { bookSpread } from '../src/book.ts'

test('book starts with cover, then pairs pages and handles an unpaired back cover', () => {
  assert.deepEqual(bookSpread(1, 6, false).pages, [1])
  assert.deepEqual(bookSpread(3, 6, false).pages, [2, 3])
  assert.deepEqual(bookSpread(5, 5, false).pages, [4, 5])
  assert.deepEqual(bookSpread(6, 6, false).pages, [6])
})

test('forward and reverse navigation visit every page once on mobile and desktop', () => {
  for (const single of [false, true]) for (const count of [1, 2, 3, 6, 101]) {
    const pages = []
    for (let i = 1; i;) {
      const spread = bookSpread(i, count, single)
      pages.push(...spread.pages)
      i = spread.next
    }
    assert.deepEqual(pages, Array.from({length: count}, (_,i) => i+1))
    for (let i = count; i;) {
      const spread = bookSpread(i, count, single)
      assert.deepEqual(pages.splice(-spread.pages.length), spread.pages)
      i = spread.previous
    }
    assert.equal(pages.length, 0)
  }
})
