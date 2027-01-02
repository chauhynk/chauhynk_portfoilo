import { useState } from 'react'
import { isBlock, type Archive, type Block } from './archive'
import { splitCollections } from './collections'
import { publicFormId } from './contact'
import { CvLanguage } from './CvLanguage'
import { cvContent, cvProjectLinks, sections, type CvDetails, type EnglishCv } from './cvData'

export function readCv(data: FormData) {
  const field = (key: string) => String(data.get(key) ?? '').trim()
  const english: EnglishCv = {
    about: field('cvEn'), education: field('educationEn'), location: field('locationEn'),
    projects: [], work: [], activities: [],
  }
  const links = data.getAll('projectId')
  const projectIds: string[] = []
  const cvDetails: CvDetails = {
    projectIds, formId: publicFormId(field('formId')),
    education: field('education'), location: field('location'), phone: field('phone'), email: field('email'),
    instagram: field('instagram').replace(/^@/, ''), projects: [], work: [], activities: [], english,
  }
  for (const {key, labels} of sections) {
    const cells = data.getAll(key).map(cell => String(cell).trim())
    const translations = data.getAll(key + 'En').map(cell => String(cell).trim())
    const width = labels.length - 1
    for (let i = 0; i < cells.length / labels.length; i++) {
      const row = cells.slice(i * labels.length, (i + 1) * labels.length)
      const translated = translations.slice(i * width, (i + 1) * width)
      if (!row.some(Boolean) && !translated.some(Boolean)) continue
      cvDetails[key].push(row.map((text, j) => text || translated[j] || ''))
      english[key].push(translated)
      if (key === 'projects') projectIds.push(String(links[i] ?? 'auto'))
    }
  }
  return { cv: field('cv'), cvDetails }
}

function Rows({ section, rows, translations, english, projects, projectIds }: {
  projects: Block[], projectIds: string[]
  section: typeof sections[number], rows: string[][], translations: string[][], english: boolean
}) {
  const { key, labels, en } = section
  const [entries, setEntries] = useState(() => rows.map((row, id) => ({ id, row, translated: translations[id], link: projectIds[id] })))
  return <details className="cv-fields">
    <summary>{english ? en[0] : labels[0]} ({entries.length})</summary>
    {entries.map(({ id, row, translated, link }, i) => <div className="cv-entry" key={id}>
      {labels.slice(0, -1).map((label, j) => <label className={j < 2 ? "wide" : undefined} hidden={english} key={label}>{label}
        <input name={key} defaultValue={row[j]} />
      </label>)}
      {en.slice(0, -1).map((label, j) => <label className={j < 2 ? "wide" : undefined} hidden={!english} key={label}>{label}
        <input name={key + 'En'} defaultValue={translated[j]} placeholder={row[j]} />
      </label>)}
      <label>{english ? 'Year' : '연도'}<input name={key} defaultValue={row[3]}/></label>
      {key === 'projects' && <label className="wide">{english ? 'Linked project' : '연결할 프로젝트'}
        <select name="projectId" defaultValue={link}>
          <option value="auto">{english ? 'Match by title' : '제목으로 자동 연결'}</option>
          <option value="">{english ? 'No link' : '연결 안 함'}</option>
          {projects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      </label>}
      <button type="button" onClick={() => setEntries(entries.filter(entry => entry.id !== id))}>{i+1}행 삭제</button>
    </div>)}
    <button className="secondary" type="button" onClick={() =>
      setEntries([...entries, { id: (entries.at(-1)?.id ?? -1) + 1, row: [], translated: [], link: 'auto' }])}>+ 행 추가</button>
  </details>
}

export function CvFields({ profile }: { profile: Pick<Archive, 'cv' | 'cvDetails' | 'items'> }) {
  const { cv, about, en } = cvContent(profile)
  const projects = splitCollections(profile.items).projects.filter(isBlock)
  const projectIds = cvProjectLinks(cv, en, projects).map(link => link.value)
  const [english, setEnglish] = useState(false)
  return <>
    <CvLanguage english={english} select={setEnglish}/>
    <label hidden={english}>CV 소개<textarea name="cv" defaultValue={about} rows={8}/></label>
    <label hidden={!english}>CV About<textarea name="cvEn" defaultValue={en.about} rows={8}/></label>
    {sections.map(section => <Rows key={section.key} section={section} rows={cv[section.key]}
      translations={en[section.key]} english={english} projects={projects} projectIds={projectIds}/>)}
    <details className="cv-fields">
      <summary>{english ? 'Education & Contact' : '학력 및 연락처'}</summary>
      <label hidden={english}>학력<textarea name="education" defaultValue={cv.education} rows={2}/></label>
      <label hidden={english}>활동 지역<input name="location" defaultValue={cv.location}/></label>
      <label hidden={!english}>Education<textarea name="educationEn" defaultValue={en.education} rows={2}/></label>
      <label hidden={!english}>Location<input name="locationEn" defaultValue={en.location}/></label>
      <label>{english ? 'Phone' : '전화번호'}<input name="phone" type="tel" defaultValue={cv.phone}/></label>
      <label>이메일<input name="email" type="email" defaultValue={cv.email}/></label>
      <label>Instagram<input name="instagram" defaultValue={cv.instagram}/></label>
      <label>Contact · Forminit {english ? 'public form ID' : '공개 Form ID'}
        <input name="formId" defaultValue={cv.formId} autoComplete="off" spellCheck={false}
          placeholder="https://forminit.com/f/…"
          onInput={({currentTarget: input}) => input.setCustomValidity(!input.value.trim() || publicFormId(input.value)
            ? '' : english ? 'Use the public Form ID or submission URL.' : '공개 Form ID 또는 제출 URL을 입력하세요.')}/>
      </label>
      <small>{english ? 'Only enter a public ID, never an API key. Email notifications go to the address set in Forminit. Leave blank to open the mail app.'
        : 'API 키를 입력하지 마세요. 문의는 Forminit에 설정한 주소로 전달됩니다. 비워 두면 메일 앱으로 연결됩니다.'}</small>
    </details>
  </>
}
