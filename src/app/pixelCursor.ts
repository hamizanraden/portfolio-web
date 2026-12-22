// Native SVG cursors keep the tip aligned even when the page is animating.
const shapes = {
  arrow: {
    outline: 'M0 0H3V3H6V6H9V9H12V12H15V15H18V18H21V21H15V24H18V30H12V27H9V21H6V24H3V27H0Z',
    accent: 'M3 9H6V12H9V15H12V18H3Z',
  },
  hand: {
    outline: 'M0 0H6V12H12V9H18V12H24V15H27V27H24V33H6V27H3V24H0V21H-3V18H-6V12H0Z',
    accent: 'M7 28H23V32H7Z',
  },
}

for (const [theme, fill, stroke, accent] of [
  ['dark', '#f8f6f7', '#201b20', '#d58093'],
  ['light', '#241e22', '#fafafa', '#9f4657'],
]) {
  for (const [name, shape] of Object.entries(shapes)) {
    for (const pressed of [false, true]) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">
        <g transform="translate(7 2) scale(${pressed ? 0.48 : 0.63})">
          <path d="${shape.outline}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>
          <path d="${shape.accent}" fill="${accent}"/>
        </g>
      </svg>`
      document.documentElement.style.setProperty(
        `--${theme}-${name}${pressed ? '-down' : ''}`,
        `url("data:image/svg+xml,${encodeURIComponent(svg)}") 7 2`,
      )
    }
  }
}
