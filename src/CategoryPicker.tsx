import { useState } from 'react'
import { ChevronDown, Plus } from 'lucide-react'
import { uniqueCategories } from './categories'

type Props = {
  options: string[]
  selected: string[]
  onChange: (names: string[]) => void
}

export function CategoryPicker({ options, selected, onChange }: Props) {
  const [custom, setCustom] = useState<string[]>([])
  const [draft, setDraft] = useState('')
  const choices = uniqueCategories([...options, ...custom])

  function add() {
    const [name] = uniqueCategories([draft])
    if (!name) return
    const existing = choices.find(value => value.toLowerCase() === name.toLowerCase())
    if (!existing) setCustom([...custom, name])
    onChange(uniqueCategories([...selected, existing ?? name]))
    setDraft('')
  }

  return <fieldset className="category-picker">
    <legend>Category</legend>
    <details>
      <summary>
        <span>{selected.join(' · ') || 'Select categories'}</span>
        <ChevronDown size={15} aria-hidden="true"/>
      </summary>
      <div className="category-options">
        {choices.map(name => <label key={name}>
          <input type="checkbox" name="category" value={name} checked={selected.includes(name)}
            onChange={e => onChange(e.target.checked ? [...selected, name] : selected.filter(value => value !== name))}/>
          {name}
        </label>)}
      </div>
      <div className="category-add">
        <input name="newCategory" aria-label="New category" placeholder="New category" maxLength={60}
          value={draft} onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              add()
            }
          }}/>
        <button type="button" className="icon" disabled={!draft.trim()} aria-label="Add category" onClick={add}>
          <Plus size={17}/>
        </button>
      </div>
    </details>
  </fieldset>
}
