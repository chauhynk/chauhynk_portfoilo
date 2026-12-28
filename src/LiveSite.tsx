import { useEffect, useState } from 'react'
import { preconnect } from 'react-dom'
import { App } from './App'
import { configured, connect, publishedArchive, readSite, url, type Snapshot } from './backend'
import { Admin } from './Admin'

export function LiveSite() {
  const [snapshot, setSnapshot] = useState<Snapshot>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!configured) return
    const client = connect(false)
    let closed = false
    let received = false
    function receive(next: Snapshot) {
      if (closed) return
      received = true
      setFailed(false)
      setSnapshot(current => current && current.revision >= next.revision ? current : next)
    }
    function refresh() {
      if (received && document.hidden) return
      readSite(client).then(receive).catch(error => {
        // Keep the existing preview available while the owner installs the schema.
        if (error.code === 'PGRST205') receive({ revision: -1, site: null })
        else if (!closed) setFailed(true)
      })
    }
    refresh()
    // A stalled first request shouldn't leave visitors on Loading… until the next poll.
    const retry = window.setTimeout(() => { if (!received) refresh() }, 5000)
    const timeout = window.setTimeout(() => { if (!received) setFailed(true) }, 15000)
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
      clearTimeout(retry)
      clearTimeout(timeout)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
      void client.removeChannel(channel)
    }
  }, [])
  if (configured && !snapshot) return <div className="empty">
    {failed ? <><p>Could not load projects.</p><button className="secondary" onClick={() => location.reload()}>Retry</button></> : 'Loading…'}
  </div>
  return <App readOnly initial={publishedArchive(snapshot?.site ?? null)} />
}

export function PortfolioPages() {
  if (configured) {
    preconnect(url, { crossOrigin: 'anonymous' })
    preconnect(url)
  }
  return /\/admin\/?$/.test(location.pathname) ? <Admin /> : <LiveSite />
}
