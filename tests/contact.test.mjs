import test from 'node:test'
import assert from 'node:assert/strict'
import { addAttachments, maxContactBytes, publicFormId, submitContact } from '../src/contact.ts'

test('Only a public Forminit ID or submission URL can configure delivery', () => {
  assert.equal(publicFormId(' form123 '), 'form123')
  assert.equal(publicFormId('https://forminit.com/f/form123/'), 'form123')
  for (const invalid of [undefined, '', 'fi_secret', 'YOUR-FORM-ID', 'https://example.com/f/form123', 'form123?redirect=abc']) {
    assert.equal(publicFormId(invalid), '')
  }
})

test('Picking files twice skips duplicates and checks the total before changing existing attachments', () => {
  const pdf = new File(['sample'], '소개.PDF')
  const txt = new File(['text'], 'message.txt')
  const files = [pdf]
  assert.deepEqual(addAttachments(files, [pdf, txt]), [pdf, txt])
  assert.equal(addAttachments(files, [new File([], 'empty.txt')]), 'unsupported')
  assert.equal(addAttachments(files, [new File(['sample'], 'test.pdf.exe')]), 'unsupported')
  const large = { name: 'image.jpg', size: maxContactBytes }
  assert.deepEqual(addAttachments([], [large]), [large])
  assert.equal(addAttachments(files, [large]), 'large')
  assert.deepEqual(files, [pdf])
})

test('Submit sends files together as multipart fields and requires acknowledgement', async t => {
  const data = new FormData()
  data.set('fi-sender-email', 'test@example.com')
  data.set('fi-text-message', '안녕하세요')
  const files = [new File(['one'], 'a.txt'), new File(['two'], 'b.txt')]
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: true }))
  assert.equal(await submitContact('form123', data, files), 'sent')
  assert.equal(request.mock.callCount(), 1)
  const [url, options] = request.mock.calls[0].arguments
  assert.equal(url, 'https://forminit.com/f/form123')
  assert.equal(options.method, 'POST')
  assert.equal(options.headers.Accept, 'application/json')
  assert.equal(options.body.get('fi-text-message'), '안녕하세요')
  assert.deepEqual(options.body.getAll('fi-file-attachments[]').map(f => f.name), ['a.txt', 'b.txt'])
})

test('Reject invalid destinations and distinguish limits, rejections and interrupted requests', async t => {
  const request = t.mock.method(globalThis, 'fetch', async () => Response.json({ success: false }))
  const submit = () => submitContact('form123', new FormData(), [])
  assert.equal(await submitContact('fi_private', new FormData(), []), 'failed')
  assert.equal(request.mock.callCount(), 0)
  assert.equal(await submit(), 'failed')
  for (const [status, expected] of [[429, 'limit'], [413, 'large'], [403, 'failed']]) {
    request.mock.mockImplementation(async () => new Response(null, { status }))
    assert.equal(await submit(), expected)
  }
  request.mock.mockImplementation(async () => { throw new TypeError('offline') })
  assert.equal(await submit(), 'unconfirmed')
})
