import { createRoot } from 'react-dom/client'
import { App } from './App'
import { isEmptySlot, parseArchive, readArchive } from './archive'
import './style.css'

const root = createRoot(document.getElementById('root')!)
const published = document.getElementById('portfolio')?.textContent

async function start() {
  if (!published && (import.meta.env.MODE === 'pages' || import.meta.env.VITE_SUPABASE_URL || /\/admin\/?$/.test(location.pathname))) {
    const { PortfolioPages } = await import('./LiveSite')
    root.render(<PortfolioPages />)
    return
  }
  const archive = published ? parseArchive(published) : await readArchive()
  if (published) {
    archive.showReferences = false
    archive.items = archive.items.filter(item => !isEmptySlot(item))
  }
  root.render(<App initial={archive} readOnly={!!published} />)
}

start().catch(() => {
  root.render(<div className="empty">
    <h2>Could not open the archive</h2>
    <p>{published ? 'Check the exported portfolio file.' : 'Allow storage for this site and try again.'}</p>
    <button className="secondary" onClick={() => location.reload()}>Try again</button>
  </div>)
})
