import test from 'node:test'
import assert from 'node:assert/strict'
import { collectionPath, moveProject, splitCollections } from '../src/collections.ts'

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
