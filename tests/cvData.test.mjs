import test from 'node:test'
import assert from 'node:assert/strict'
import { cvContent, defaults, validCvDetails } from '../src/cvData.ts'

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
