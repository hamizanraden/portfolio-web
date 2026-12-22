import { frameBudget } from '../../shared/frameBudget'
// Angles are measured from the downward vertical in the SVG's local space.
export const charms = [
  { rest: -61, length: 152, bottom: 240, halfWidth: 0 },
  { rest: -23, length: 210, bottom: 350, halfWidth: 36 },
  { rest: 9, length: 190, bottom: 299, halfWidth: 64 },
  { rest: 65, length: 144, bottom: 214, halfWidth: 90 },
]
const rad = Math.PI / 180
const limit = (x: number, max: number) => Math.max(-max, Math.min(max, x))

export function animateChain(root: HTMLDivElement, reduced: boolean, jingle: (speed: number) => void) {
  const assembly = root.querySelector<HTMLDivElement>('[data-assembly]')!
  const surfaces = root.querySelectorAll<SVGSVGElement>('.chain-charm')
  const parts = charms.map(({ rest, length, bottom, halfWidth }, i) => ({
    node: surfaces[i],
    rest: rest * rad,
    length,
    angle: rest * rad,
    velocity: 0,
    radius: Math.hypot(bottom, halfWidth),
    corner: Math.atan2(halfWidth, bottom),
  }))
  // Reserve a gutter for the shadow and keep the swinging tips clear of the copy.
  let reach = 290
  const section = root.closest('#profile')!
  const copy = section.querySelector('.about-copy')!
  const resize = new ResizeObserver(() => {
    const { width, left, right } = root.getBoundingClientRect()
    if (!width) return
    const edge = copy.getBoundingClientRect().left
    const gap = Math.min(left, (edge >= right ? edge : document.documentElement.clientWidth) - right)
    reach = 250 + (Math.max(0, gap - 12) * 500) / width
    wake()
  })
  let x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    tx = 0,
    ty = 0
  let frame = 0,
    last = 0,
    visible = false
  let impact = 0
  let drag: { id: number; index: number; x: number; y: number; angle: number; offset: number } | null = null

  function step(dt: number) {
    // The spring-mounted ring transfers its acceleration to every pendant.
    const ax = (tx - x) * 190 - vx * (drag ? 25 : 12)
    const ay = (ty - y) * 190 - vy * (drag ? 25 : 12)
    vx += ax * dt
    vy += ay * dt
    x = limit(x + vx * dt, 47)
    y += vy * dt
    parts.forEach((p, i) => {
      const held = drag?.index === i
      const force = (ax * Math.cos(p.angle) + ay * Math.sin(p.angle)) / p.length
      const gravity = (-8300 / p.length) * Math.sin(p.angle - p.rest)
      const room = reach - x * Math.sign(p.angle)
      const bound = room >= p.radius ? 1.72 : Math.asin(room / p.radius) - p.corner
      const torque = held && drag ? 640 * (limit(drag.angle, bound) - p.angle) : gravity + force
      p.velocity = limit(p.velocity + (torque - (held ? 43 : reduced ? 14 : 2.45) * p.velocity) * dt, 10)
      const next = p.angle + p.velocity * dt
      // A moving link rattles as it passes through its resting position.
      if ((p.angle - p.rest) * (next - p.rest) <= 0 || Math.abs(next) > bound) {
        impact = Math.max(impact, Math.abs(p.velocity))
      }
      p.angle = limit(next, bound)
      if (next !== p.angle) p.velocity *= -0.15
    })
    // Soft contacts allow a little overlap, like tags hanging at different depths.
    for (let i = 1; i < parts.length; i++) {
      const a = parts[i - 1],
        b = parts[i]
      const overlap = 0.42 - (b.angle - a.angle)
      if (overlap <= 0) continue
      impact = Math.max(impact, a.velocity - b.velocity)
      const impulse = Math.max(0, 105 * overlap + 6 * (a.velocity - b.velocity)) * dt
      if (drag?.index !== i - 1) a.velocity -= impulse
      if (drag?.index !== i) b.velocity += impulse
    }
  }

  const limited = frameBudget()
  function render(now: number) {
    const busy = limited(now)
    if (!drag && now - last < (busy ? 30 : 15)) {
      frame = requestAnimationFrame(render)
      return
    }
    frame = 0
    let elapsed = Math.min((now - last) / 1000, 0.05)
    last = now
    while (elapsed > 0) {
      const dt = Math.min(elapsed, 1 / 120)
      step(dt)
      elapsed -= dt
    }
    if (visible && impact > 0) jingle(impact)
    impact = 0
    // Translate in the original 500 × 520 coordinate system. Round subpixel
    // noise so stationary parts do not invalidate their styles each frame.
    const translation = `translate(${((100 * x) / 500).toFixed(3)}%, ${((100 * y) / 520).toFixed(3)}%)`
    if (assembly.style.transform !== translation) assembly.style.transform = translation
    for (const p of parts) {
      const twist = Math.cos(limit(p.velocity * 0.075, 0.52))
      p.node.style.transform = 'rotate(' + p.angle.toFixed(5) + 'rad) scaleX(' + twist.toFixed(4) + ')'
    }
    if (
      visible &&
      (drag ||
        Math.hypot(x, y, vx, vy) > 0.05 ||
        parts.some((p) => Math.abs(p.velocity) + Math.abs(p.angle - p.rest) > 0.001))
    ) {
      frame = requestAnimationFrame(render)
    } else {
      root.removeAttribute('data-moving')
    }
  }
  function wake() {
    if (frame || !visible) return
    root.setAttribute('data-moving', '')
    last = performance.now()
    frame = requestAnimationFrame(render)
  }
  function point(e: PointerEvent) {
    const box = root.getBoundingClientRect()
    return { x: ((e.clientX - box.left) * 500) / box.width, y: ((e.clientY - box.top) * 520) / box.height }
  }
  function down(e: PointerEvent) {
    const node = (e.target as Element).closest('[data-part]')
    if (!node || drag || e.button !== 0) return
    const index = Number(node.getAttribute('data-part'))
    const pos = point(e)
    const angle = parts[index]?.angle ?? 0
    drag = {
      id: e.pointerId,
      index,
      x: pos.x - x,
      y: pos.y - y,
      angle,
      offset: angle - Math.atan2(250 + x - pos.x, pos.y - 151 - y),
    }
    root.setPointerCapture(e.pointerId)
    wake()
  }
  function move(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return
    const pos = point(e)
    const whole = drag.index === -1
    tx = limit((pos.x - drag.x) * (whole ? 1 : 0.21), whole ? 45 : 28)
    ty = Math.max(-10, Math.min(whole ? 43 : 24, (pos.y - drag.y) * (whole ? 1 : 0.28)))
    if (!whole) {
      const target = Math.atan2(250 + x - pos.x, pos.y - 151 - y) + drag.offset
      drag.angle = limit(
        drag.angle + Math.atan2(Math.sin(target - drag.angle), Math.cos(target - drag.angle)),
        1.64,
      )
    }
    impact = Math.max(
      impact,
      Math.hypot(tx - x, ty - y) / 12,
      whole ? 0 : Math.abs(drag.angle - parts[drag.index].angle) * 6,
    )
  }
  function release(e: PointerEvent) {
    if (e.pointerId !== drag?.id) return
    drag = null
    tx = ty = 0
    wake()
  }
  function key(e: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(e.key)) return
    e.preventDefault()
    const index = Number((e.target as Element).getAttribute('data-part'))
    const kick = e.key === 'ArrowRight' ? -4 : 4
    if (index === -1) vx = -kick * 100
    else parts[index].velocity = kick
    wake()
  }
  // Feed scroll distance into the same springs as dragging. Shorter tags
  // react faster, and the pendulum solver handles the follow-through.
  let scrollTop = window.scrollY
  let scrollTravel = 0
  let lastScroll = 0
  function onScroll() {
    if (!visible) return
    const top = window.scrollY
    const distance = limit(top - scrollTop, 180)
    scrollTop = top
    if (drag || !distance) return
    // Small trackpad deltas should also rattle the links during a swing.
    const now = performance.now()
    if (now - lastScroll > 160) scrollTravel = 0
    lastScroll = now
    scrollTravel += Math.abs(distance)
    if (scrollTravel >= 24) {
      impact = Math.max(impact, 1 + scrollTravel / 60)
      scrollTravel = 0
    }
    vx = limit(vx + distance * 0.58, 235)
    vy = limit(vy + distance * 0.85, 290)
    for (const p of parts) {
      const impulse = (distance * (1.9 + 0.3 * Math.sin(p.angle))) / p.length
      p.velocity = limit(p.velocity + impulse, 4)
    }
    wake()
  }
  let entered = false
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (!visible) {
        cancelAnimationFrame(frame)
        frame = 0
        impact = 0
        root.removeAttribute('data-moving')
        return
      }
      scrollTop = window.scrollY
      if (!entered && !reduced) {
        parts.forEach((p, i) => {
          p.velocity = [1.6, 0.9, -0.8, -1.4][i]
        })
        impact = 2.4
      }
      entered = true
      wake()
    },
    { threshold: 0.3 },
  )
  observer.observe(root)
  // Rasterize the SVG charms before they swing into the mobile viewport.
  // Keep the actual physics and sound tied to the visible intersection.
  const approach =
    !reduced && matchMedia('(pointer: coarse)').matches
      ? new IntersectionObserver(
          ([entry]) => {
            if (!entered && entry.isIntersecting) root.setAttribute('data-moving', '')
            if (entered || entry.isIntersecting) approach?.disconnect()
          },
          { rootMargin: '200px 0px' },
        )
      : null
  approach?.observe(root)
  if (!reduced) window.addEventListener('scroll', onScroll, { passive: true })
  resize.observe(root)
  resize.observe(section)
  root.addEventListener('pointerdown', down)
  root.addEventListener('pointermove', move)
  root.addEventListener('lostpointercapture', release)
  root.addEventListener('keydown', key)
  return () => {
    window.removeEventListener('scroll', onScroll)
    observer.disconnect()
    approach?.disconnect()
    resize.disconnect()
    root.removeAttribute('data-moving')
    cancelAnimationFrame(frame)
    root.removeEventListener('pointerdown', down)
    root.removeEventListener('pointermove', move)
    root.removeEventListener('lostpointercapture', release)
    root.removeEventListener('keydown', key)
  }
}
