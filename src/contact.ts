// The public form ID is safe to publish. Never take a destination URL or API key from visitors.
export function publicFormId(value?: string) {
  const match = value?.trim().match(/^(?:https:\/\/forminit\.com\/f\/)?([a-zA-Z0-9_-]{4,64})\/?$/)
  const id = match?.[1] ?? ''
  return /^(fi_|YOUR-FORM-ID$)/i.test(id) ? '' : id
}

export const contactFileTypes = '.pdf,.jpg,.jpeg,.png,.webp,.gif,.heic,.tif,.tiff,.psd,.txt,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,.mp4,.mov'
const extensions = new Set(contactFileTypes.split(','))
export const maxContactBytes = 25_000_000

export function addAttachments(current: File[], added: File[]) {
  const files = [...current]
  for (const file of added) {
    if (!file.size || !extensions.has(file.name.slice(file.name.lastIndexOf('.')).toLowerCase())) {
      return 'unsupported'
    }
    if (files.some(f => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) continue
    files.push(file)
  }
  if (files.reduce((sum, file) => sum + file.size, 0) > maxContactBytes) return 'large'
  return files
}

export function fileSize(bytes: number) {
  return bytes >= 1_000_000 ? (bytes / 1_000_000).toFixed(1) + ' MB' : Math.ceil(bytes / 1000) + ' KB'
}

export async function submitContact(id: string, data: FormData, files: File[]) {
  const formId = publicFormId(id)
  if (!formId) return 'failed'
  for (const file of files) data.append('fi-file-attachments[]', file)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 90_000)
  try {
    const response = await fetch('https://forminit.com/f/' + formId, {
      method: 'POST', headers: { Accept: 'application/json' }, body: data,
      signal: controller.signal, credentials: 'omit', redirect: 'error',
    })
    if (response.status === 429) return 'limit'
    if (response.status === 413) return 'large'
    if (!response.ok) return 'failed'
    const result = await response.json()
    return result?.success === true ? 'sent' : 'failed'
  } catch {
    return 'unconfirmed'
  } finally {
    clearTimeout(timer)
  }
}
