import { gapPresets, type GapChoice } from './mediaSpacing'

type GapPickerProps = {
  label: string
  value: GapChoice | null
  inherited?: GapChoice
  change: (choice: GapChoice | null) => void
}

export function GapPicker({ label, value, inherited, change }: GapPickerProps) {
  const custom = typeof value === 'string'
  return <div className="gap-picker">
    <select aria-label={label} value={custom ? 'custom' : value ?? 'default'}
      onChange={e => {
        const next = e.target.value
        change(next === 'default' ? null : next === 'custom' ? String(value ?? inherited) : Number(next))
      }}>
      {inherited !== undefined && <option value="default">Default{inherited !== '' && ' · ' + inherited + 'px'}</option>}
      {gapPresets.map(px => <option key={px} value={px}>{px}px</option>)}
      <option value="custom">Custom</option>
    </select>
    {custom && <label>
      <input type="number" min="0" step="1" required inputMode="numeric" aria-label={label + ' in pixels'}
        value={value} onFocus={e => e.currentTarget.select()} onChange={e => change(e.target.value)}/>
      px
    </label>}
  </div>
}
