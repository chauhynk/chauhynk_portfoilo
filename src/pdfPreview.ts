export type PdfPreview = { image: string, ratio: number }
export type PdfPreviews = Record<string, PdfPreview>

// Keep the first page within mobile canvas limits even for long Figma panels.
export function previewSize(width: number, height: number) {
  const scale = Math.min(1024 / width, 12000 / height, Math.sqrt(8_000_000 / (width * height)))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)), scale }
}

export function retainedPreviews(paths: string[], previews: PdfPreviews = {}): PdfPreviews {
  return Object.fromEntries(paths.filter(path => previews[path]).map(path => [path, previews[path]]))
}
