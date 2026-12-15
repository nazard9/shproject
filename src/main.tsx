import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, HashRouter, MemoryRouter } from 'react-router-dom'
import App from './App'
import './index.css'

/**
 * Router choice:
 * - normal app (dev / hosted): BrowserRouter
 * - single-file build (npm run build:html) opened from disk: HashRouter (#/pursuits/…)
 * - same file shown inside a sandboxed previewer (Teams, Outlook, SharePoint → about:srcdoc):
 *   there is no real URL to write to, so keep navigation in memory, seeded from any #/path.
 */
function Root() {
  if (!import.meta.env.VITE_HASH_ROUTER) return <BrowserRouter><App /></BrowserRouter>
  const hasRealUrl = /^(https?|file):$/.test(window.location.protocol)
  if (hasRealUrl) return <HashRouter><App /></HashRouter>
  const start = window.location.hash.replace(/^#/, '') || '/'
  return <MemoryRouter initialEntries={[start]}><App /></MemoryRouter>
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><Root /></React.StrictMode>,
)
