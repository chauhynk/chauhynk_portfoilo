import type { Block } from './archive'

export const introduction = `디자인을 한다는 것은 일상을 유심히 들여다보는 일이라고 생각합니다. 익숙함 속에서 무심코 지나쳐 온 것들을 발견하고, 그 안에 담긴 사람들의 삶과 이야기를 헤아리는 데 관심이 있습니다.

관찰한 것을 옮기는 과정에서, 때로는 대상을 바라보는 제 자신의 시선을 의심합니다. 그저 보기 좋은 이미지를 만드는 데 몰두한 나머지, 처음 마주했던 대상의 의미를 잃어버리지는 않았는지 돌아봅니다.`

export const sections = [
  { key: 'projects', prefix: 'P', en: ['Selected Projects', 'Organizations', 'Category', 'Year'], labels: ['주요 프로젝트', '참여 기관', '구분', '연도'] },
  { key: 'work', prefix: 'W', en: ['Experience', 'Team', 'Role & Duration', 'Year'], labels: ['실무 경험', '소속', '역할 및 기간', '연도'] },
  { key: 'activities', prefix: 'A', en: ['Exhibitions & Campus Activities', 'Affiliation / Type', 'Role', 'Year'], labels: ['전시 및 교내 활동', '소속 및 유형', '역할', '연도'] },
] as const

type Content = {
  education: string
  location: string
} & Record<typeof sections[number]['key'], string[][]>

export type EnglishCv = Content & { about: string }
export type CvDetails = Content & { projectIds?: string[], phone?: string, email: string, formId?: string, instagram: string, english?: EnglishCv }

export const defaults: CvDetails = {
  education: '건국대학교 산업디자인학과\n재학 중 · 2027년 졸업 예정',
  location: '대한민국 서울',
  phone: '+82 10 9927 8455',
  email: 'chauhynk@gmail.com',
  formId: import.meta.env?.VITE_CONTACT_FORM_ID,
  instagram: 'chauhynk',
  projects: [
    ['서남아시아 시장을 위한 AI 기반 CMF 디자인', '포스코스틸리온 × 건국대학교', '산학협력', '2026'],
    ['Future of New Mobile Form Factor', '삼성전자 × 건국대학교', '산학협력', '2026'],
    ['아파트와 주민들', '건국대학교 산업디자인학과', '졸업전시', '2026'],
    ['TiPS', '건국대학교 산업디자인학과', '졸업전시', '2026'],
  ],
  work: [
    ['BM Smile', 'AI TF TEAM', '팀원 · 3개월', '2025'],
  ],
  activities: [
    ['졸업전시준비위원회', '건국대학교 산업디자인학과', '홍보팀장', '2026'],
    ['제58대 학생회', '건국대학교 산업디자인학과', '기획팀원', '2025'],
    ['Collisionmontage', '기획 전시', '기획팀원', '2024'],
    ['Pearl In Shell', '기획 전시', '기획팀원', '2022'],
  ],
}

// English rows use the same order and year as their Korean counterparts.
const english: EnglishCv = {
  about: `To me, designing means looking closely at everyday life. I’m drawn to the things we overlook because they’re so familiar, and to the lives and stories behind them.

As I bring what I observe into my work, I sometimes question my own way of seeing. I ask myself whether I’ve become so absorbed in making a beautiful image that I’ve lost sight of what my subject meant to me when I first encountered it.`,
  education: 'Konkuk University, Industrial Design\nExpected graduation in 2027',
  location: 'Seoul, South Korea',
  projects: [
    ['AI-Assisted CMF Design for the Southwest Asian Market', 'POSCO STEELEON × Konkuk University', 'Industry Collaboration'],
    ['Future of New Mobile Form Factor', 'Samsung Electronics × Konkuk University', 'Industry Collaboration'],
    ['Apartment Resident', 'Industrial Design, Konkuk University', 'Graduation Exhibition'],
    ['TiPS', 'Industrial Design, Konkuk University', 'Graduation Exhibition'],
  ],
  work: [
    ['BM Smile', 'AI TF TEAM', 'Member · 3 months'],
  ],
  activities: [
    ['Graduation Exhibition Committee', 'Industrial Design, Konkuk University', 'Publicity Team Lead'],
    ['58th Student Council', 'Industrial Design, Konkuk University', 'Planning Team Member'],
    ['Collisionmontage', 'Curated Exhibition', 'Planning Team Member'],
    ['Pearl In Shell', 'Curated Exhibition', 'Planning Team Member'],
  ],
}

export function cvContent(profile: { cv?: string, cvDetails?: CvDetails }) {
  const cv = { ...defaults, ...profile.cvDetails }
  const about = profile.cv || (profile.cvDetails ? '' : introduction)
  if (cv.english) return { cv, about, en: cv.english }

  // Older archives may have edited, reordered or removed entries before translations existed.
  const en: EnglishCv = {
    about: about === introduction ? english.about : '',
    education: cv.education === defaults.education ? english.education : '',
    location: cv.location === defaults.location ? english.location : '',
    projects: [], work: [], activities: [],
  }
  for (const {key} of sections) {
    en[key] = cv[key].map(row => {
      const index = defaults[key].findIndex(original => original.every((v, i) => v === row[i]))
      return english[key][index] ?? ['', '', '']
    })
  }
  return { cv, about, en }
}

// Existing CV titles predate project links and differ from the published titles.
const originalProjects = new Map([
  ['서남아시아 시장을 위한 AI 기반 CMF 디자인', 'ecabcafb-7ad0-4024-bcf9-d733b6ebbeb1'],
  ['아파트와 주민들', '2faa80e8-6ded-4f88-92c1-d6045ba8a74d'],
  ['TiPS', 'bd5c9ed4-fc58-4115-ac11-ef1e2a039b8a'],
])

export function cvProjectLinks(cv: CvDetails, en: EnglishCv, projects: Block[]) {
  const normalize = (s?: string) => s?.normalize().trim().toLowerCase()
  return cv.projects.map(([title], i) => {
    const selected = cv.projectIds?.[i] ?? originalProjects.get(title) ?? 'auto'
    if (selected !== 'auto') {
      const project = projects.find(p => p.id === selected)
      return { project, value: project?.id ?? '' }
    }
    const titles = [normalize(title), normalize(en.projects[i]?.[0])].filter(Boolean)
    const matches = projects.filter(p => titles.includes(normalize(p.title)) || titles.includes(normalize(p.english?.title)))
    return { project: matches.length === 1 ? matches[0] : undefined, value: 'auto' }
  })
}

function validContent(value: Content, translated: boolean) {
  return value && typeof value.education === 'string' && typeof value.location === 'string'
    && sections.every(({key, labels}) => Array.isArray(value[key]) && value[key].every(row =>
      Array.isArray(row) && row.length === labels.length - (translated ? 1 : 0) && row.every(v => typeof v === 'string')))
}

export function validCvDetails(value: CvDetails) {
  return validContent(value, false) && typeof value.email === 'string' && typeof value.instagram === 'string'
    && (value.projectIds === undefined || (Array.isArray(value.projectIds) && value.projectIds.length === value.projects.length
      && value.projectIds.every(id => typeof id === 'string')))
    && (value.formId === undefined || typeof value.formId === 'string')
    && (value.phone === undefined || typeof value.phone === 'string')
    && (value.english === undefined || (validContent(value.english, true) && typeof value.english.about === 'string'
      && sections.every(({key}) => value.english![key].length === value[key].length)))
}
