import { createContext, useContext, useLayoutEffect, useState } from 'react'
import type { Archive, Block } from './archive'
import { prepareProject } from './ui'
import { ContactForm } from './ContactForm'
import { CvLanguage } from './CvLanguage'
import { cvContent, cvProjectLinks, sections } from './cvData'
import './cv.css'

const Frame = createContext(0)
const duration = 1100
const interval = 55

function useScrambleFrame(english: boolean, contactOnly: boolean) {
  const [frame, setFrame] = useState(Infinity)
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setFrame(Infinity)
      return
    }
    // Restart before the translated text is painted, keeping focus on the language button.
    setFrame(0)
    const start = performance.now()
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start
      if (elapsed >= duration) clearInterval(timer)
      setFrame(elapsed >= duration ? Infinity : Math.floor(elapsed / interval))
    }, interval)
    return () => clearInterval(timer)
  }, [english, contactOnly])
  return frame
}

// Keep the original glyph in the line box so the animation never changes wrapping.
function Text({ children, delay = 0 }: { children: string, delay?: number }) {
  const tick = useContext(Frame) - delay
  if (tick >= 12) return children
  return <>{Array.from(children, (char, i) => {
    const seed = i * 7 + char.charCodeAt(0)
    const reveal = 2 + Math.floor(7 * i / children.length) + seed % 4
    if (tick >= reveal) return char
    const pool = /[가-힣]/.test(char) ? 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ' :
      /[0-9]/.test(char) ? '0123456789' : /[iljIft]/.test(char) ? 'iljt' :
      /[a-z]/.test(char) ? 'abcdeknosuvxyz' : /[A-Z]/.test(char) ? 'ABCDEFHKLNRSTVXZ' : ''
    if (!pool) return char
    return <span key={i} className="cv-glyph">{char}<span aria-hidden="true">{pool[(seed + (tick + 10) * (seed % 5 + 1)) % pool.length]}</span></span>
  })}</>
}

export function Cv({ archive, projects, openProject, contactOnly }: {
  contactOnly: boolean
  archive: Archive, projects: Block[], openProject: (project: Block, english: boolean) => void
}) {
  const [english, setEnglish] = useState(false)
  const frame = useScrambleFrame(english, contactOnly)
  const { cv, about: koreanAbout, en } = cvContent(archive)
  const links = cvProjectLinks(cv, en, projects)
  const about = (english && en.about) || koreanAbout
  const education = (english && en.education) || cv.education
  const location = (english && en.location) || cv.location
  const { phone, email, instagram } = cv
  const contactLabel = english ? 'Contact' : '연락처'
  const Name = contactOnly ? 'span' : 'strong'
  const identity = <>
    <Name><Text delay={7}>{english ? archive.name : '윤찬혁'}</Text></Name>
    {location && <p><Text delay={7}>{location}</Text></p>}
  </>
  const channels = [
    { label: english ? 'Phone' : '전화', text: phone, href: 'tel:' + phone?.replace(/[^+0-9]/g, '') },
    { label: english ? 'Email' : '이메일', text: email, href: 'mailto:' + email },
    { label: 'Instagram', text: instagram && '@' + instagram, href: 'https://www.instagram.com/' + encodeURIComponent(instagram) + '/', external: true },
  ]
  const linksToContact = channels.map(({ label, text, href, external }) => {
    if (!text) return null
    const link = <a key={href} href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}>
      <Text delay={8}>{text}</Text>
    </a>
    return contactOnly ? <section key={href}><h2><Text>{label}</Text></h2>{link}</section> : link
  })
  if (contactOnly) return <Frame.Provider value={frame}>
    <CvLanguage english={english} select={setEnglish}/>
    <section className="cv contact" lang={english ? 'en' : 'ko'} aria-label={contactLabel}>
      <section><h2><Text>{contactLabel}</Text></h2>{identity}</section>
      {linksToContact}
      {email && <ContactForm email={email} formId={cv.formId} english={english}/>}
    </section>
  </Frame.Provider>
  return <Frame.Provider value={frame}>
    <CvLanguage english={english} select={setEnglish}/>
    <section className="cv" lang={english ? 'en' : 'ko'} aria-label={english ? archive.name + ' CV' : '윤찬혁 이력서'}>
      <div className="cv-records">
        {sections.map(({key, prefix, labels: kr, en: translated}, section) => {
          const labels = english ? translated : kr
          const rows = cv[key]
          const delay = section * 3
          if (!rows.length) return null
          return <table key={key} aria-label={labels[0]}>
            <thead><tr>{[english ? 'Ref' : '번호', ...labels].map(label =>
              <th scope="col" key={label}><Text delay={delay}>{label}</Text></th>)}</tr></thead>
            <tbody>{rows.map((row, i) => <tr key={i}>
              {[prefix + '.' + String(i + 1).padStart(2, '0'), ...row].map((text, j) => {
                const content = <Text delay={delay + Math.min(i + 1, 3)}>{(english && en[key][i]?.[j - 1]) || text}</Text>
                const project = key === 'projects' && j === 1 && links[i].project
                return <td key={j}>{project ? <a href={'#/cv/' + project.id}
                  onPointerEnter={() => prepareProject(project)} onFocus={() => prepareProject(project)}
                  onClick={event => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
                    event.preventDefault()
                    openProject(project, english)
                  }}>{content}</a> : content}</td>
              })}
            </tr>)}</tbody>
          </table>
        })}
      </div>
      <aside>
        {about && <section><h2><Text>{english ? 'About' : '소개'}</Text></h2>
          {about.split(/\n\s*\n/).map((p, i) => <p key={i}><Text delay={Math.min(i + 1, 4)}>{p}</Text></p>)}
        </section>}
        {education && <section><h2><Text delay={4}>{english ? 'Education' : '학력'}</Text></h2>
          <p><Text delay={5}>{education}</Text></p>
        </section>}
        {(location || phone || email || instagram) && <section><h2><Text delay={6}>{contactLabel}</Text></h2>
          {identity}
          {linksToContact}
        </section>}
      </aside>
    </section>
  </Frame.Provider>
}
