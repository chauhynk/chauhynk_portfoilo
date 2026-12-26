export const introduction = `디자인을 한다는 것은 일상을 유심히 들여다보는 일이라고 생각합니다. 익숙함 속에서 무심코 지나쳐 온 것들을 발견하고, 그 안에 담긴 사람들의 삶과 이야기를 헤아리는 데 관심이 있습니다.

관찰한 것을 옮기는 과정에서, 때로는 대상을 바라보는 제 자신의 시선을 의심합니다. 그저 보기 좋은 이미지를 만드는 데 몰두한 나머지, 처음 마주했던 대상의 의미를 잃어버리지는 않았는지 돌아봅니다.`

export const sections = [
  { key: 'projects', prefix: 'P', labels: ['주요 프로젝트', '참여 기관', '구분', '연도'] },
  { key: 'work', prefix: 'W', labels: ['실무 경험', '소속', '역할 및 기간', '연도'] },
  { key: 'activities', prefix: 'A', labels: ['전시 및 교내 활동', '소속 및 유형', '역할', '연도'] },
] as const

export type CvDetails = {
  education: string
  location: string
  email: string
  instagram: string
} & Record<typeof sections[number]['key'], string[][]>

export const defaults: CvDetails = {
  education: '건국대학교 산업디자인학과\n재학 중 · 2027년 졸업 예정',
  location: '대한민국 서울',
  email: 'chauhynk@gmail.com',
  instagram: 'chauhynk',
  projects: [
    ['서남아시아 시장을 위한 AI 기반 CMF 디자인', '포스코스틸리온 × 건국대학교', '산학협력', '2026'],
    ['Future of New Mobile Form Factor', '삼성전자 × 건국대학교', '산학협력', '2026'],
    ['아파트와 주민들', '건국대학교 산업디자인학과', '졸업전시', '2026'],
    ['TiPS', '건국대학교 산업디자인학과', '졸업전시', '2026'],
  ],
  work: [
    ['BM Smile', 'AI 태스크포스', '팀원 · 3개월', '2025'],
  ],
  activities: [
    ['졸업전시준비위원회', '건국대학교 산업디자인학과', '홍보팀장', '2026'],
    ['제58대 학생회', '건국대학교 산업디자인학과', '기획팀원', '2025'],
    ['Collisionmontage', '전시', '기획팀원', '2024'],
    ['Pearl In Shell', '아카이빙 전시', '기획팀원', '2022'],
  ],
}

export function validCvDetails(value: CvDetails) {
  return value && [value.education, value.location, value.email, value.instagram].every(v => typeof v === 'string')
    && sections.every(({ key, labels }) => Array.isArray(value[key]) && value[key].every(row =>
      Array.isArray(row) && row.length === labels.length && row.every(v => typeof v === 'string')))
}
