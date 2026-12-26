import { useEffect, useState } from 'react'
import { App } from './App'
import { emptyArchive } from './archive'
import { configured, connect, publishedArchive, readSite, type Snapshot } from './backend'
import { Admin } from './Admin'

const demo = emptyArchive()
demo.description = 'Reference images for layout preview. Open each project to see the original creator and source.'

export function LiveSite() {
  const [snapshot, setSnapshot] = useState<Snapshot>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!configured) return
    const client = connect(false)
    let closed = false
    function receive(next: Snapshot) {
      if (closed) return
      setFailed(false)
      setSnapshot(current => current && current.revision >= next.revision ? current : next)
    }
    function refresh() {
      if (document.hidden) return
      readSite(client).then(receive).catch(error => {
        // Keep the existing preview available while the owner installs the schema.
        if (error.code === 'PGRST205') receive({ revision: -1, site: null })
        else if (!closed) setFailed(true)
      })
    }
    refresh()
    const channel = client.channel('public-portfolio')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'portfolio_live' },
        event => receive(event.new as Snapshot))
      .subscribe(status => { if (status === 'SUBSCRIBED') refresh() })
    // Catch missed events after reconnect, tab suspension or a blocked WebSocket.
    const timer = window.setInterval(refresh, 30000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    return () => {
      closed = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
      void client.removeChannel(channel)
    }
  }, [])
  if (configured && !snapshot) return <div className="empty">
    {failed ? <><p>Could not load projects.</p><button className="secondary" onClick={() => location.reload()}>Retry</button></> : 'Loading…'}
  </div>
  return <App readOnly initial={snapshot?.site ? publishedArchive(snapshot.site) : demo} />
}

export function PortfolioPages() {
  return /\/admin\/?$/.test(location.pathname) ? <Admin /> : <LiveSite />
}
