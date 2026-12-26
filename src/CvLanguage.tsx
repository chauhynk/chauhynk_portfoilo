export function CvLanguage({ english, select }: { english: boolean, select: (english: boolean) => void }) {
  return <div className="cv-language" role="group" aria-label={english ? 'Language' : '언어'}>
    <button type="button" lang="ko" aria-pressed={!english} onClick={() => select(false)}>KR</button>
    <span aria-hidden="true">/</span>
    <button type="button" lang="en" aria-pressed={english} onClick={() => select(true)}>EN</button>
  </div>
}
