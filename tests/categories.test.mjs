import test from 'node:test'
import assert from 'node:assert/strict'
import { categoryNames, categoryText, uniqueCategories } from '../src/categories.ts'

test('existing entries keep their single category and translation', () => {
  const item = { discipline: '조사', english: { discipline: 'Research' } }
  assert.deepEqual(categoryNames(item), ['조사'])
  assert.equal(categoryText(item, true), 'Research')
  assert.deepEqual(categoryNames({}), ['Uncategorized'])
})

test('each category falls back to its own label when a translation is missing', () => {
  const item = {
    discipline: 'Research',
    additionalCategories: [{ name: '공간 디자인', english: 'Spatial Design' }, { name: 'Photo, Video' }],
  }
  assert.deepEqual(categoryNames(item), ['Research', '공간 디자인', 'Photo, Video'])
  assert.equal(categoryText(item), 'Research · 공간 디자인 · Photo, Video')
  assert.equal(categoryText(item, true), 'Research · Spatial Design · Photo, Video')
})

test('custom categories ignore whitespace, case and equivalent Unicode spellings', () => {
  const names = ['Editorial', '  editorial ', '', '공간   디자인', '공간 디자인'.normalize('NFD')]
  assert.deepEqual(uniqueCategories(names), ['Editorial', '공간 디자인'])
})
