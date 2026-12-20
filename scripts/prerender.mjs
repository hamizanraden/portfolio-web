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
  // Ship the hero styles with the HTML to avoid a render-blocking round trip.
  // Relative URLs in the generated stylesheet were relative to /assets/.
  const sheet = html.match(/<link rel="stylesheet"[^>]*href="\.\/(assets\/index-[^"]+\.css)"[^>]*>/)
  if (!sheet) throw new Error('Missing hero stylesheet')
  const css = (await readFile('dist/' + sheet[1], 'utf8'))
    .replace(/url\((["']?)\.\//g, 'url($1./assets/')
  const page = html.replace(sheet[0], () => '<style>' + css + '</style>')
  await writeFile('dist/index.html', page.replace(root, () => '<div id="root">' + markup + '</div>'))
} finally {
  await vite.close()
}
