import test from 'node:test'
import assert from 'node:assert/strict'
import { collectionPath, compareProjectDates, moveProject, splitCollections } from '../src/collections.ts'

test('date order uses the full Added date, keeps ties stable and puts undated items last', () => {
  const entries = [undefined, '2025-12-31', '2026-05-04', '2026-05-09', '2026-05-04', '2026-06-01']
    .map((projectDate, id) => ({ id, projectDate }))
  const ids = oldest => [...entries].sort((a, b) => compareProjectDates(a, b, oldest)).map(item => item.id)
  assert.deepEqual(ids(false), [5, 3, 2, 4, 1, 0])
  assert.deepEqual(ids(true), [1, 2, 4, 3, 5, 0])
})

test('manual reordering skips other dates in the same collection', () => {
  const a = { id: 'a', projectDate: '2026-11-11' }
  const b = { id: 'b', projectDate: '2026-11-12' }
  const c = { ...a, id: 'c' }
  assert.deepEqual(moveProject([a, b, c], a, 1), [c, b, a])
  assert.equal(moveProject([a, b, c], b, -1), undefined)
})

test('existing projects stay in Projects, and gallery children do not become Works', () => {
  const project = { kind: 'block', id: 'project', gallery: ['a.jpg', 'b.jpg'] }
  const work = { kind: 'block', id: 'photo', collection: 'works', gallery: ['c.jpg'] }
  const child = { kind: 'block', id: 'project_0', projectId: project.id }
  const workChild = { ...child, id: 'photo_0', projectId: work.id, collection: 'works' }
  assert.deepEqual(splitCollections([project, child]), { projects: [project], works: [] })
  assert.deepEqual(splitCollections([project, child, work, workChild]), { projects: [project], works: [work] })
  assert.equal(collectionPath('projects'), '#/')
  assert.equal(collectionPath('works'), '#/works')
})

test('reordering interleaved entries only changes the selected collection', () => {
  const a = { id: 'a' }, b = { id: 'b', collection: 'projects' }
  const x = { id: 'x', collection: 'works' }, y = { id: 'y', collection: 'works' }
  const list = Object.freeze([a, x, b, y])
  assert.deepEqual(moveProject(list, y, -1), [a, y, b, x])
  assert.deepEqual(moveProject(list, a, 1), [b, x, a, y])
  assert.equal(moveProject(list, x, -1), undefined)
  assert.equal(moveProject(list, b, 1), undefined)
})
