import { readFile, writeFile, readdir } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

// Reuse the actual hero components. Only the interactive sections load in the browser.
const vite = await createServer({
  configFile: false, appType: 'custom', esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const html = await readFile('dist/index.html', 'utf8')
  const portrait = (await readdir('dist/assets')).find(file => /^profile-.*\.webp$/.test(file))
  const root = '<div id="root"></div>'
  if (!portrait || !html.includes(root)) throw new Error('Missing portrait or React root')
  const markup = renderToString(createElement(App))
    .replaceAll('/assets/profile.webp', './assets/' + portrait)
    .replaceAll('/portraits/', './portraits/')
  // Discover the render-blocking sheet before the entry and module preloads.
  const page = html.replace(/(  <script type="module"[\s\S]*?)(  <link rel="stylesheet"[^>]*>\s*)/, '$2$1')
  await writeFile('dist/index.html', page.replace(root, () => '<div id="root">' + markup + '</div>'))
} finally {
  await vite.close()
}
