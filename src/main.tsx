import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App'
import './styles/intro.css'

import './styles/global.css'
import './app/pixelCursor'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)
function hydrate() {
  hydrateRoot(root, app)
}

if (!root.hasChildNodes()) {
  createRoot(root).render(app)
} else if (root.inert && matchMedia('(max-width: 960px)').matches) {
  // During the intro, yield one paint to the SSR portrait before React mounts.
  // Skip, keyboard navigation and the timeout all bypass a delayed frame.
  const events = new AbortController()
  const options = { signal: events.signal, capture: true }
  function start() {
    if (events.signal.aborted) return
    events.abort()
    cancelAnimationFrame(frame)
    clearTimeout(deadline)
    hydrate()
  }
  const deadline = window.setTimeout(start, 180)
  const frame = requestAnimationFrame(() => window.setTimeout(start, 0))
  window.addEventListener('pointerdown', start, options)
  window.addEventListener('keydown', start, options)
} else {
  hydrate()
}
