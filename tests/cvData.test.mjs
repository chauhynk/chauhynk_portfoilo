import test from 'node:test'
import assert from 'node:assert/strict'
import { cvContent, cvProjectLinks, defaults, validCvDetails } from '../src/cvData.ts'

test('Older CVs inherit the phone number and an explicit blank hides it', () => {
  const { phone, ...legacy } = defaults
  assert.ok(validCvDetails(legacy))
  assert.equal(cvContent({ cvDetails: legacy }).cv.phone, phone)
  assert.equal(cvContent({ cvDetails: { ...legacy, phone: '' } }).cv.phone, '')
  assert.ok(!validCvDetails({ ...legacy, phone: 42 }))
})

test('English CV translations share the Korean rows and dates', () => {
  const { cv, en } = cvContent({})
  assert.equal(cv.work[0][1], 'AI TF TEAM')
  assert.equal(en.work[0][1], 'AI TF TEAM')
  assert.ok(validCvDetails(cv))
  assert.ok(validCvDetails({ ...cv, english: en }))
  assert.ok(!validCvDetails({ ...cv, english: { ...en, projects: [] } }))
})

test('Legacy edits and reordered rows do not pick up unrelated translations', () => {
  const cvDetails = { ...defaults, projects: [defaults.projects[2], ['추가', '소속', '구분', '2026']] }
  const { en } = cvContent({ cv: '수정한 소개', cvDetails })
  assert.equal(en.about, '')
  assert.equal(en.projects[0][0], 'Apartment Resident')
  assert.deepEqual(en.projects[1], ['', '', ''])
})

test('Selected project links use stable IDs and unique bilingual titles', () => {
  const { cv, en } = cvContent({})
  const apartment = { id: '2faa80e8-6ded-4f88-92c1-d6045ba8a74d', title: '아파트의 주민들' }
  const mobile = { id: 'mobile', title: '모바일', english: { title: 'future of new mobile form factor' } }
  const links = cvProjectLinks(cv, en, [apartment, mobile])
  assert.equal(links[2].project, apartment)
  assert.equal(links[1].project, mobile)
  assert.equal(links[1].value, 'auto')
  assert.equal(cvProjectLinks(cv, en, [mobile, {id: 'second', title: cv.projects[1][0]}])[1].project, undefined)
})

test('CV editors can set or disable links, and missing projects remain plain text', () => {
  const { cv, en } = cvContent({})
  const edited = { ...cv, projectIds: ['id', '', 'deleted', 'auto'] }
  const item = { id: 'id', title: cv.projects[1][0] }
  assert.ok(validCvDetails(edited))
  assert.ok(!validCvDetails({ ...cv, projectIds: ['id'] }))
  assert.deepEqual(cvProjectLinks(edited, en, [item]).map(link => link.project), [item, undefined, undefined, undefined])
})
