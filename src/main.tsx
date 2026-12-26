import { createRoot } from 'react-dom/client'
import { App } from './App'
import { emptyArchive, isEmptySlot, parseArchive, readArchive } from './archive'
import './style.css'

const root = createRoot(document.getElementById('root')!)
const published = document.getElementById('portfolio')?.textContent

async function start() {
  if (!published && import.meta.env.MODE === 'pages') {
    const demo = emptyArchive()
    demo.description = 'Reference images for layout preview. Open each project to see the original creator and source.'
    root.render(<App initial={demo} readOnly />)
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
