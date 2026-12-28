export const videoTypes = ['video/mp4', 'video/webm']

export function isVideo(media: File | string) {
  return typeof media === 'string' ? /\.(mp4|webm)$/i.test(media) : videoTypes.includes(media.type)
}

export async function checkVideo(file: File) {
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.preload = 'metadata'
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => video.videoWidth ? resolve() : reject()
      video.onerror = () => reject()
      video.src = url
    })
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
  }
}

export function isPdf(media: File | string) {
  return typeof media === 'string' ? /\.pdf$/i.test(media) : media.type === 'application/pdf'
}

export function mediaSizeLimit(file: File) {
  return (isPdf(file) ? 50 : 20) * 1024 * 1024
}
