import { useState } from 'react'
import type { Archive } from './archive'
import { defaults, introduction, sections, type CvDetails } from './cvData'

export function readCv(data: FormData) {
  const field = (key: string) => String(data.get(key) ?? '').trim()
  const cvDetails: CvDetails = {
    education: field('education'), location: field('location'), email: field('email'),
    instagram: field('instagram').replace(/^@/, ''), projects: [], work: [], activities: [],
  }
  for (const {key, labels} of sections) {
    const cells = data.getAll(key).map(cell => String(cell).trim())
    for (let i = 0; i < cells.length; i += labels.length) {
      const row = cells.slice(i, i + labels.length)
      if (row.some(Boolean)) cvDetails[key].push(row)
    }
  }
  return { cv: field('cv'), cvDetails }
}

function Rows({ section, rows }: { section: typeof sections[number], rows: string[][] }) {
  const { key, labels } = section
  const [entries, setEntries] = useState(() => rows.map((row, id) => ({ id, row })))
  return <details className="cv-fields">
    <summary>{labels[0]} ({entries.length})</summary>
    {entries.map(({ id, row }, i) => <div className="cv-entry" key={id}>
      {labels.map((label, j) => <label key={label}>{label}
        <input name={key} defaultValue={row[j]} />
      </label>)}
      <button type="button" onClick={() => setEntries(entries.filter(entry => entry.id !== id))}>{i+1}행 삭제</button>
    </div>)}
    <button className="secondary" type="button" onClick={() =>
      setEntries([...entries, { id: (entries.at(-1)?.id ?? -1) + 1, row: [] }])}>+ 행 추가</button>
  </details>
}

export function CvFields({ profile }: { profile: Pick<Archive, 'cv' | 'cvDetails'> }) {
  const cv = profile.cvDetails ?? defaults
  return <>
    <label>CV 소개<textarea name="cv" defaultValue={profile.cv || (profile.cvDetails ? '' : introduction)} rows={8}/></label>
    {sections.map(section => <Rows key={section.key} section={section} rows={cv[section.key]}/>)}
    <details className="cv-fields">
      <summary>학력 및 연락처</summary>
      <label>학력<textarea name="education" defaultValue={cv.education} rows={2}/></label>
      <label>활동 지역<input name="location" defaultValue={cv.location}/></label>
      <label>이메일<input name="email" type="email" defaultValue={cv.email}/></label>
      <label>Instagram<input name="instagram" defaultValue={cv.instagram}/></label>
    </details>
  </>
}
