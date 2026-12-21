import { readFile, writeFile, readdir } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer } from 'vite'

// Render both sides of the first scroll transition before the deferred bundle loads.
const vite = await createServer({
  configFile: false, appType: 'custom', esbuild: { jsx: 'automatic' },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx')
  const html = await readFile('dist/index.html', 'utf8')
  const assets = await readdir('dist/assets')
  const keychain = assets.find(file => /^keychain-.*\.webp$/.test(file))
  const portrait = assets.find(file => /^profile-.*\.webp$/.test(file))
  const root = '<div id="root"></div>'
  if (!keychain || !portrait || !html.includes(root)) throw new Error('Missing portrait or React root')
  const markup = renderToString(createElement(App))
    .replaceAll('/assets/keychain.webp', './assets/' + keychain)
    .replaceAll('/assets/profile.webp', './assets/' + portrait)
    .replaceAll('/portraits/', './portraits/')
  // Ship the hero styles with the HTML to avoid a render-blocking round trip.
  // Relative URLs in the generated stylesheet were relative to /assets/.
  const sheet = html.match(/<link rel="stylesheet"[^>]*href="\.\/(assets\/index-[^"]+\.css)"[^>]*>/)
  if (!sheet) throw new Error('Missing hero stylesheet')
  const css = (await readFile('dist/' + sheet[1], 'utf8'))
    .replace(/url\((["']?)\.\//g, 'url($1./assets/')
  // The server-rendered portrait can paint without hydration. Keep module
  // discovery parallel but give the image priority on narrow connections.
  // Start low priority transfers after the hero image, without waiting for React.
  const sceneFiles = assets.filter(file => /^(Sections|gsap)-.+\.(js|css)$/.test(file))
  const warmScene = `<script>
  if (matchMedia('(pointer: coarse)').matches && !navigator.connection?.saveData &&
      !matchMedia('(prefers-reduced-data: reduce)').matches) {
    document.querySelector('.portrait-color')?.decode().then(() => {
      for (const file of ${JSON.stringify(sceneFiles)}) {
        const link = document.createElement('link')
        link.rel = file.endsWith('.css') ? 'preload' : 'modulepreload'
        if (link.rel === 'preload') link.as = 'style'
        link.fetchPriority = 'low'
        link.crossOrigin = ''
        link.href = './assets/' + file
        document.head.append(link)
      }
    }).catch(() => {})
  }
  </script>`
  const page = html.replace('</body>', warmScene + '</body>')
    .replaceAll('<link rel="modulepreload"', '<link rel="modulepreload" fetchpriority="low"')
    .replace('<script type="module"', '<script type="module" fetchpriority="low"')
    // Keep a disabled link so Vite sees the inlined CSS as already present
    // when preloading dialogs. Re-inserting @font-face forces a full relayout.
    .replace(sheet[0], () => '<style>' + css + '</style><link rel="stylesheet" disabled href="./' + sheet[1] + '">')
  await writeFile('dist/index.html', page.replace(root, () => '<div id="root">' + markup + '</div>'))
} finally {
  await vite.close()
}
