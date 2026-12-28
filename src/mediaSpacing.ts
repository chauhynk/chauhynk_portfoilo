export const defaultMediaGap = 16
export const gapPresets = [0, 16, 32, 64]

// A null gap follows the project default. The first item has no leading space.
export type MediaSpacing = { defaultGap: number, before: (number | null)[] }
export type GapChoice = number | string // preset or editable custom input

export function gapChoice(value: number): GapChoice {
  return gapPresets.includes(value) ? value : String(value)
}

export function mediaGap(spacing: MediaSpacing | undefined, index: number) {
  if (!index) return 0
  const gap = spacing?.before?.[index] ?? spacing?.defaultGap
  return gap !== undefined && Number.isFinite(gap) && gap >= 0 ? gap : defaultMediaGap
}

export function mediaSpacing(gap: GapChoice, entries: { gap: GapChoice | null }[]): MediaSpacing {
  return {
    defaultGap: Number(gap),
    before: entries.map((entry, i) => i && entry.gap !== null ? Number(entry.gap) : null),
  }
}
