import { useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Paperclip, X } from 'lucide-react'
import { Text, useScrambledPlaceholder } from './CvScramble'
import { addAttachments, contactFileTypes, fileSize, publicFormId, submitContact } from './contact'
import './contact.css'

const feedback = {
  email: ['답장받을 이메일 주소를 확인해 주세요.', 'Enter a valid email address for replies.'],
  message: ['내용을 입력해 주세요.', 'Enter your message.'],
  unsupported: ['빈 파일이거나 지원하지 않는 형식입니다. PDF, 이미지, 문서 또는 ZIP 파일을 선택해 주세요.', 'Empty or unsupported file. Choose a PDF, image, document or ZIP file.'],
  large: ['첨부파일의 총 용량을 25 MB 이하로 줄여 주세요.', 'Keep attachments under 25 MB in total.'],
  limit: ['5초 후 다시 시도해 주세요.', 'Wait five seconds and try again.'],
  failed: ['전송하지 못했습니다. 다시 시도하거나 위 이메일로 직접 보내 주세요.', 'Could not send. Please try again or use the email address above.'],
  unconfirmed: ['접수 여부를 확인할 수 없습니다. 작성한 내용은 그대로 남아 있습니다.', 'Could not confirm receipt. Your message is still here.'],
  sent: ['메시지가 접수되었습니다.', 'Message received.'],
  draft: ['메일 앱에서 전송을 완료해 주세요.', 'Finish sending in your email app.'],
}

type Status = keyof typeof feedback | 'sending' | 'idle'

export function ContactForm({ english, email, formId }: { english: boolean, email: string, formId?: string }) {
  const id = publicFormId(formId)
  const [status, setStatus] = useState<Status>('idle')
  const [files, setFiles] = useState<File[]>([])
  const [dragging, setDragging] = useState(false)
  const picker = useRef<HTMLInputElement>(null)
  const sender = useRef<HTMLInputElement>(null)
  const message = useRef<HTMLTextAreaElement>(null)
  const emailHint = useScrambledPlaceholder('name@example.com', 3)
  const subjectHint = useScrambledPlaceholder(english ? 'Subject (optional)' : '제목을 입력하세요 (선택)', 4)
  const messageHint = useScrambledPlaceholder(english ? 'Write your message here.' : '문의 내용을 작성해 주세요.', 5)
  const busy = status === 'sending'
  const error = !busy && status !== 'idle' && status !== 'sent' && status !== 'draft'
  const resetStatus = () => setStatus('idle')

  function attach(list: FileList | null) {
    if (busy || !list?.length) return
    const next = addAttachments(files, Array.from(list))
    if (typeof next === 'string') return setStatus(next)
    setFiles(next)
    resetStatus()
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const from = sender.current!
    const body = message.current!
    if (!from.validity.valid || !/@.+\..+/.test(from.value)) {
      from.focus()
      return setStatus('email')
    }
    if (!body.value.trim()) {
      body.focus()
      return setStatus('message')
    }
    const data = new FormData(form)
    const subject = String(data.get('fi-text-subject') ?? '').trim()
    if (!subject) data.delete('fi-text-subject')
    if (!id) {
      const text = body.value.trim() + '\r\n\r\n' + (english ? 'Reply to' : '회신 주소') + ' · ' + from.value
      window.location.href = 'mailto:' + encodeURIComponent(email).replace('%40', '@')
        + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text)
      setStatus('draft')
      return
    }
    setStatus('sending')
    const result = await submitContact(id, data, files)
    if (result === 'sent') {
      form.reset()
      setFiles([])
    }
    setStatus(result)
  }

  return <form className="contact-form" aria-labelledby="contact-heading" onSubmit={send} noValidate
    method="post" encType="multipart/form-data" aria-busy={busy}>
    <h3 id="contact-heading" lang="en"><Text delay={2}>Contact</Text></h3>
    <fieldset disabled={busy} onInput={resetStatus}>
      <input type="hidden" name="_gotcha" defaultValue=""/>
      <label className="mail-row">
        <span><Text delay={3}>{english ? 'Your email' : '보내는 사람'}</Text></span>
        <input ref={sender} name="fi-sender-email" type="email" autoComplete="email" required
          autoCapitalize="none" maxLength={254} placeholder={emailHint} aria-invalid={status === 'email'}/>
      </label>
      <label className="mail-row">
        <span><Text delay={4}>{english ? 'Subject' : '제목'}</Text></span>
        <input name="fi-text-subject" maxLength={180} placeholder={subjectHint}/>
      </label>
      <label className="mail-row">
        <span><Text delay={5}>{english ? 'Message' : '내용'}</Text></span>
        <textarea ref={message} name="fi-text-message" required rows={7} maxLength={10000}
          placeholder={messageHint} aria-invalid={status === 'message'}/>
      </label>
      <div className={'mail-row mail-files' + (dragging ? ' dragging' : '')}
        onDragOver={e => { e.preventDefault(); setDragging(Boolean(id) && !busy) }}
        onDragLeave={e => { if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setDragging(false) }}
        onDrop={e => { e.preventDefault(); setDragging(false); if (id) attach(e.dataTransfer.files) }}>
        <span><Text delay={6}>{english ? 'Attachments' : '첨부파일'}</Text></span>
        {id ? <div>
          <input ref={picker} type="file" hidden multiple accept={contactFileTypes}
            onChange={e => { attach(e.target.files); e.target.value = '' }}/>
          <div className="mail-picker">
            <button type="button" onClick={() => picker.current?.click()}>
              <Paperclip aria-hidden="true"/><span><Text delay={6}>{english ? 'Add files' : '파일 추가'}</Text></span>
            </button>
            <span className="drop-hint"><Text delay={6}>{english ? 'or drop them here' : '또는 여기에 파일을 놓으세요'}</Text></span>
            <span className="mail-limit"><Text delay={6}>{english ? '25 MB total' : '총 25 MB까지'}</Text></span>
          </div>
          {files.map((file, i) => <div className="mail-file" key={i}>
            <span>{file.name}</span><span>{fileSize(file.size)}</span>
            <button type="button" aria-label={(english ? 'Remove ' : '삭제 ') + file.name}
              onClick={() => { setFiles(files.filter(f => f !== file)); resetStatus() }}><X aria-hidden="true"/></button>
          </div>)}
        </div> : <span><Text delay={6}>{english ? 'Add files in your email app before sending.' : '메일 앱에서 파일을 첨부해 주세요.'}</Text></span>}
      </div>
    </fieldset>
    <div className="mail-footer">
      <span role="status" aria-live={status === 'idle' ? 'off' : 'polite'} className={error ? 'mail-error' : undefined}>
        {status === 'idle' ? <Text delay={7}>{id
          ? english ? 'Forminit stores your email, message and files for this inquiry.' : '문의 접수 시 이메일과 내용, 첨부파일이 Forminit에 저장됩니다.'
          : english ? 'Review and send in your email app.' : '메일 앱에서 내용을 확인한 뒤 보내 주세요.'}</Text>
          : status === 'sending' ? (english ? 'Sending…' : '전송 중…') : feedback[status][english ? 1 : 0]}
      </span>
      <button className="mail-send" type="submit" disabled={busy || status === 'sent'}>
        <span><Text delay={8}>{status === 'sent' ? (english ? 'Sent' : '전송 완료')
          : id ? (english ? 'Send' : '보내기') : (english ? 'Open email app' : '메일 앱 열기')}</Text></span>
        {status !== 'sent' && <ArrowUpRight aria-hidden="true"/>}
      </button>
    </div>
  </form>
}
