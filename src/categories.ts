export type Category = { name: string, english?: string }

type Categorized = {
  discipline?: string
  english?: { discipline?: string }
  additionalCategories?: Category[]
}

// The first category keeps the original storage format for previously published items.
export function categoriesOf(item: Categorized): Category[] {
  const first = { name: item.discipline ?? 'Uncategorized', english: item.english?.discipline }
  return [first, ...(item.additionalCategories ?? [])]
}

export function categoryNames(item: Categorized) {
  return categoriesOf(item).map(category => category.name)
}

export function categoryText(item: Categorized, english = false) {
  return categoriesOf(item).map(c => (english && c.english) || c.name).join(' · ')
}

export function uniqueCategories(names: string[]) {
  const result = new Map<string, string>()
  for (const value of names) {
    const name = value.trim().replace(/\s+/g, ' ').normalize()
    const key = name.toLowerCase()
    if (name && !result.has(key)) result.set(key, name)
  }
  return [...result.values()]
}
