import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react'

const Frame = createContext(Infinity)
const duration = 1100
const interval = 55

export function CvScramble({ english, contactOnly, children }: {
  english: boolean, contactOnly: boolean, children: ReactNode
}) {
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
  return <Frame.Provider value={frame}>{children}</Frame.Provider>
}

function scrambleChar(char: string, i: number, length: number, tick: number) {
  const seed = i * 7 + char.charCodeAt(0)
  const reveal = 2 + Math.floor(7 * i / length) + seed % 4
  if (tick >= reveal) return char
  const pool = /[가-힣]/.test(char) ? 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ' :
    /[0-9]/.test(char) ? '0123456789' : /[iljIft]/.test(char) ? 'iljt' :
    /[a-z]/.test(char) ? 'abcdeknosuvxyz' : /[A-Z]/.test(char) ? 'ABCDEFHKLNRSTVXZ' : ''
  return pool ? pool[(seed + (tick + 10) * (seed % 5 + 1)) % pool.length] : char
}

// Native placeholders take plain text. Keep the animation independent of the field's value.
export function useScrambledPlaceholder(text: string, delay: number) {
  const tick = useContext(Frame) - delay
  if (tick >= 12) return text
  return Array.from(text, (char, i) => scrambleChar(char, i, text.length, tick)).join('')
}

// Keep the original glyph in the line box so the animation never changes wrapping.
export function Text({ children, delay = 0 }: { children: string, delay?: number }) {
  const tick = useContext(Frame) - delay
  if (tick >= 12) return children
  return <>{Array.from(children, (char, i) => {
    const glyph = scrambleChar(char, i, children.length, tick)
    if (glyph === char) return char
    return <span key={i} className="cv-glyph">{char}<span aria-hidden="true">{glyph}</span></span>
  })}</>
}
