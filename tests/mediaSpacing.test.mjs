import test from 'node:test'
import assert from 'node:assert/strict'
import { gapChoice, mediaGap, mediaSpacing } from '../src/mediaSpacing.ts'

test('legacy media have 16px between items and no leading gap', () => {
  assert.equal(mediaGap(undefined, 0), 0)
  assert.equal(mediaGap(undefined, 1), 16)
})

test('custom gaps, explicit zero, and inherited spacing survive a round trip', () => {
  const entries = [null, 0, null, '23', 64].map(gap => ({ gap }))
  const spacing = JSON.parse(JSON.stringify(mediaSpacing('12', entries)))
  assert.deepEqual(entries.map((_, i) => mediaGap(spacing, i)), [0, 0, 12, 23, 64])
  assert.equal(gapChoice(spacing.before[3]), '23')
  assert.equal(gapChoice(spacing.before[1]), 0)
  assert.equal(mediaGap(spacing, 5), 12)
})

test('reordering preserves a gap above the moved item and suppresses any leading gap', () => {
  const spaced = { gap: 32 }, inherit = { gap: null }
  const moved = mediaSpacing(0, [inherit, spaced, inherit])
  assert.deepEqual(moved.before, [null, 32, null])
  assert.equal(mediaGap(moved, 2), 0)
  assert.deepEqual(mediaSpacing(0, [spaced, inherit]).before, [null, null])
})
