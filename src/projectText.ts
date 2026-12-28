export type ProjectText = {
  title?: string
  description?: string
  discipline?: string
  credits?: string
}

// This project was published before the editor supported translations.
const apartmentOriginal = `유명인들이 자신의 탄소제로 생활방식을 자랑하는 것이 목표인가, 가난한 도시 공동체에 태양에너지와 화장실과 대중교통을 공급하는 것이 목표인가. 그는 학계가 실천 가능성 대신 불가능성을 옹호하는 흐름에서 가장 큰 희망을 보았다. 데이비스는 불가능해 보이는 해결책을 찾아 싸우지 않으면, 죽어도 상관없는 인류와 살 자격이 있는 인류를 선별하는 작업에 공모하게 된다고 경고한다.

한국에서도 이 구분은 그대로 통한다. 아파트 한 채의 면적과 가격이 삶의 질을 재는 거의 유일한 척도가 된 사회에서, 부는 철저히 사적인 형태로 쌓인다. 공공도서관과 생활체육시설, 공원은 사적 축적을 따라가지 못한다. (⋯) 데이비스의 제안대로라면, 각자의 집을 똑똑하게 만들기보다 집 바깥에서 보낼 공간을 짓는 편이 탄소를 더 빨리 줄인다. 사적 쾌적함에 치르는 돈을 공공 예산으로 옮기자는 제안은 한국에서 세금 논쟁으로 번졌다. 그래서 한국의 기후 정책 문서는 도서관과 공원을 적극적인 감축 수단으로 고려하지 않는다.`

const apartmentEnglish = `Is the goal for celebrities to show off their zero-carbon lifestyles, or to bring solar power, toilets and public transit to poor urban communities? What gave him the most hope was a shift in academia toward championing the impossible over the feasible. Davis warns that unless we seek out and fight for seemingly impossible solutions, we become complicit in deciding who can be left to die and who deserves to live.

The same distinction holds in South Korea. In a society where the size and price of an apartment have become almost the sole measure of quality of life, wealth accumulates in strictly private forms. Public libraries, community sports facilities and parks fail to keep pace with the accumulation of private wealth. (…) Following Davis’s proposal, we could cut carbon emissions faster by building places where people can spend time outside the home than by making individual homes smarter. In South Korea, the proposal to redirect spending on private comforts into public budgets turned into a debate over taxes. As a result, South Korea’s climate policy documents overlook libraries and parks as tools for reducing emissions.`

export function projectEnglish(project: { description: string, english?: ProjectText }): ProjectText {
  if (project.english) return project.english
  return project.description.trim() === apartmentOriginal ? { description: apartmentEnglish } : {}
}
