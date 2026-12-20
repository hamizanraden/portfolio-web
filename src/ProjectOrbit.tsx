import { frameBudget } from './frameBudget'
import { AnimatePresence, motion, useIsPresent, useReducedMotion, type Variants } from 'motion/react'
import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import portrait from '../assets/profile.webp'
import skillsPortrait from '../assets/skills.webp'
import Icon from './Icon'
import { useCopy, type Mode } from './data'
import { siJavascript, siPhp, siLaravel, siPython, siCplusplus, siTailwindcss } from 'simple-icons'

const skills = [
  { name: 'JS', logo: siJavascript },
  { name: 'PHP', logo: siPhp },
  { name: 'Laravel + Blade', logo: siLaravel },
  { name: 'Python', logo: siPython },
  { name: 'C++', logo: siCplusplus },
  { name: 'Tailwind', logo: siTailwindcss },
]

const paths = {
  profile: { tilt: 16, direction: -1 },
  code: { tilt: -16, direction: -1 },
}
type OrbitState = { angle: number, tilt: number, speed: number }

function OrbitLine() {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      <ellipse cx="50" cy="50" rx="50" ry="50" pathLength="1000" />
    </svg>
  )
}

// Share the same angle, tilt and speed across character changes.
function startOrbit(guide: HTMLDivElement, container: HTMLDivElement, state: OrbitState, path: typeof paths.profile) {
  const cards = [...container.querySelectorAll('button')]
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const orbitDuration = 16000
  const turn = 2 * Math.PI
  const art = guide.parentElement!
  const lines = art.querySelectorAll<SVGEllipseElement>('.orbit ellipse')
  let visible = false
  let radiusX: number, radiusY: number, frame: number
  let previousTime: number | null = null
  let hovered: HTMLButtonElement | null = null
  const limited = frameBudget()
  let floatPhase = 0
  const lift = cards.map(() => 0)
  
  function positionCards() {
    const radians = state.tilt * Math.PI / 180
    const cos = Math.cos(radians)
    const sin = Math.sin(radians)
    const tilt = state.tilt.toFixed(2) + 'deg'
    if (art.style.getPropertyValue('--tilt') !== tilt) art.style.setProperty('--tilt', tilt)
    const flow = (-1000 * state.angle / turn).toFixed(2)
    lines.forEach(line => { line.style.strokeDashoffset = flow })
    cards.forEach((card, index) => {
      const phase = state.angle + turn * index / cards.length
      const depth = Math.sin(phase)
      const x = radiusX * Math.cos(phase)
      const y = radiusY * depth
      const left = cos * x - sin * y
      const top = sin * x + cos * y + lift[index] * Math.sin(floatPhase + index * 1.2)
      // Keep orbit placement independent of Motion's entrance and exit transforms.
      card.style.translate = `calc(-50% + ${left.toFixed(2)}px) calc(-50% + ${top.toFixed(2)}px)`
      card.style.scale = (0.94 + depth * 0.13).toFixed(4)
      const layer = depth >= 0 ? '2' : '0'
      if (card.style.zIndex !== layer) card.style.zIndex = layer
      const opacity = depth < 0 ? (1 + depth * .35).toFixed(3) : '1'
      if (card.style.getPropertyValue('--depth') !== opacity) card.style.setProperty('--depth', opacity)
    })
  }
  
  // Touch devices can run a steady orbit on the browser's animation clock.
  // Leave transform/opacity to Motion for character entrances and exits.
  const touchOrbit = matchMedia('(hover: none) and (pointer: coarse)')
  const native = CSS.supports('translate: 1px 1px') && CSS.supports('animation-timing-function: steps(2, jump-none)') && 'animate' in Element.prototype
  let flights: Animation[] = []
  function stopFlights() {
    if (!flights.length) return
    const elapsed = Number(flights[0].currentTime ?? 0)
    state.angle = (state.angle + path.direction * turn * elapsed / orbitDuration) % turn
    flights.forEach(animation => animation.cancel())
    flights = []
    positionCards()
  }
  function startFlights() {
    const tilt = state.tilt * Math.PI / 180
    const cos = Math.cos(tilt), sin = Math.sin(tilt)
    const timing = { duration: orbitDuration, iterations: Infinity }
    const flow = -1000 * state.angle / turn
    for (const line of lines) {
      flights.push(line.animate({ strokeDashoffset: [flow, flow - 1000 * path.direction] }, timing))
    }
    // Use the smallest multiple of four that keeps chord error below
    // half a CSS pixel, even after resizing. Share it across all cards.
    const radius = Math.max(radiusX, radiusY, 1)
    const segments = 4 * Math.ceil(Math.PI / (4 * Math.acos(1 - .48 / radius)))
    const frames = Array.from({ length: segments + 1 }, (_, i) => {
      const phase = turn * i / segments
      const depth = Math.sin(phase)
      const x = radiusX * Math.cos(phase), y = radiusY * depth
      return {
        translate: `calc(-50% + ${(cos*x - sin*y).toFixed(2)}px) calc(-50% + ${(sin*x + cos*y).toFixed(2)}px)`,
        scale: (.94 + depth * .13).toFixed(4),
        filter: `opacity(${(1 + Math.min(0, depth) * .35).toFixed(3)})`,
      }
    })
    cards.forEach((card, i) => {
      const phase = (1 + state.angle / turn + i / cards.length) % 1
      const reverse = path.direction < 0
      const options: KeyframeAnimationOptions = {
        ...timing, direction: reverse ? 'reverse' : 'normal',
        delay: -(reverse ? 1 - phase : phase) * orbitDuration,
      }
      flights.push(card.animate(frames, options))
      flights.push(card.animate([{ zIndex: '2' }, { zIndex: '0' }], { ...options, easing: 'steps(2, jump-none)' }))
    })
  }

  function measureOrbit() {
    const width = guide.offsetWidth, height = guide.offsetHeight
    if (width === radiusX * 2 && height === radiusY * 2) return
    const moving = flights.length > 0
    stopFlights()
    radiusX = width / 2
    radiusY = height / 2
    positionCards()
    if (moving) updateMotion()
  }
  function rotateCards(time: number) {
    if (native && touchOrbit.matches && state.tilt === path.tilt && !hovered && Math.abs(state.speed - path.direction) < .001) {
      startFlights()
      return
    }
    const busy = limited(time)
    if (previousTime !== null && time - previousTime < (busy ? 30 : 15)) {
      frame = requestAnimationFrame(rotateCards)
      return
    }
    const dt = previousTime === null ? 0 : Math.min(time - previousTime, 64)
    const blend = 1 - Math.exp(-dt / 165)
    state.tilt += (path.tilt - state.tilt) * blend
    if (Math.abs(path.tilt - state.tilt) < .01) state.tilt = path.tilt
    // Brake gently, then keep the cards close to their resting positions.
    const target = hovered ? 0 : path.direction
    state.speed += (target - state.speed) * (hovered ? 1 - Math.exp(-dt / 85) : blend)
    if (hovered && Math.abs(state.speed) < 0.001) state.speed = 0
    floatPhase = (floatPhase + turn * dt / 2600) % turn
    cards.forEach((card, index) => {
      const amplitude = hovered ? (card === hovered ? 4 : 1.8) : 0
      lift[index] += (amplitude - lift[index]) * blend
    })
    state.angle = (state.angle + state.speed * turn * dt / orbitDuration) % turn
    previousTime = time
    positionCards()
    frame = requestAnimationFrame(rotateCards)
  }
  function updateMotion() {
    stopFlights()
    cancelAnimationFrame(frame)
    previousTime = null
    if (reducedMotion.matches) {
      lift.fill(0)
      state.angle = turn / (2 * cards.length)
      state.tilt = path.tilt
      state.speed = path.direction
      positionCards()
    }
    if (visible && !document.hidden && !reducedMotion.matches && !container.querySelector(':focus-visible')) {
      frame = requestAnimationFrame(rotateCards)
    }
  }

  const controller = new AbortController()
  const options = { signal: controller.signal }
  for (const card of cards) {
    card.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') {
        hovered = card
        if (flights.length) updateMotion()
      }
    }, options)
    card.addEventListener('pointerleave', () => {
      if (hovered === card) hovered = null
    }, options)
    card.addEventListener('focus', updateMotion, options)
    card.addEventListener('blur', updateMotion, options)
  }
  const observer = new ResizeObserver(measureOrbit)
  observer.observe(guide)
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    updateMotion()
  })
  visibility.observe(art)
  touchOrbit.addEventListener('change', updateMotion, options)
  reducedMotion.addEventListener('change', updateMotion, options)
  document.addEventListener('visibilitychange', updateMotion, options)
  measureOrbit()
  container.dataset.positioned = 'true'
  updateMotion()
  return () => {
    controller.abort()
    observer.disconnect()
    visibility.disconnect()
    stopFlights()
    cancelAnimationFrame(frame)
  }
}

type OrbitProps = {
  mode: Mode
  onDetails: () => void
}

const cardMotion: Variants = {
  hidden: { opacity: 0, scale: 0.78, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.32, ease: 'easeOut' } },
  exit: { opacity: 0, scale: 0.8, y: -5, transition: { duration: 0.16, ease: 'easeIn' } },
}

type CardProps = OrbitProps & {
  guide: RefObject<HTMLDivElement | null>
  orbit: RefObject<OrbitState>
}

function OrbitCards({ mode, onDetails, guide, orbit }: CardProps) {
  const present = useIsPresent()
  const reduce = useReducedMotion()
  const cards = useRef<HTMLDivElement>(null)
  const path = paths[mode.icon]
  useLayoutEffect(() => startOrbit(guide.current!, cards.current!, orbit.current, path), [guide, orbit, path])
  const variants = reduce ? undefined : cardMotion

  return (
    <motion.div id="cards" ref={cards} inert={!present}
      initial="hidden" animate="visible" exit="exit"
      variants={{ visible: { transition: { staggerChildren: reduce ? 0 : 0.045 } } }}>
      {mode.icon === 'code' ? skills.map(({ name, logo }) => (
        <motion.button variants={variants} className="skill-card" key={name} onClick={onDetails}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={logo.path} />
          </svg>
          <span>{name}</span>
        </motion.button>
      )) : mode.orbit?.map(item => (
        <motion.button variants={variants} key={item.icon} onClick={onDetails}>
          <i><Icon name={item.icon} /></i>
          <span>{item.name}<small>{item.type}</small></span>
        </motion.button>
      ))}
    </motion.div>
  )
}

const portraitAssets = {
  profile: {
    name: 'about', widths: [400, 640, 847], fallback: portrait, height: 1221,
    // Match the responsive preload in index.html.
    sizes: '(max-width: 960px) min(73vw, 398px), min(37vw, 512px)',
  },
  code: {
    name: 'skills', widths: [480, 800, 1120, 1440], fallback: skillsPortrait, height: 2166,
    sizes: '(max-width: 960px) min(93vw, 554px), min(46vw, 650px)',
  },
}

function Portrait({ kind, active, onReady }: {
  kind: Mode['icon']
  active: boolean
  onReady?: () => void
}) {
  const { photo } = useCopy()
  const { name, widths, fallback, height, sizes } = portraitAssets[kind]
  const full = widths[widths.length - 1]
  const sources = (type: string) => widths.map(width => {
    const url = type === 'webp' && width === full
      ? fallback
      : import.meta.env.BASE_URL + 'portraits/' + name + '-' + width + '.' + type
    return url + ' ' + width + 'w'
  }).join(', ')

  return <picture className="portrait" data-portrait={kind} aria-hidden={!active}>
    <source type="image/avif" srcSet={sources('avif')} sizes={sizes}/>
    <img className="portrait-color" alt={photo} width={full} height={height}
      fetchPriority={active ? 'high' : 'low'} decoding="async"
      onLoad={onReady} srcSet={sources('webp')} sizes={sizes} src={fallback}/>
  </picture>
}

export default function ProjectOrbit(props: OrbitProps & {warmSkills: boolean}) {
  const { mode } = props
  // On slow connections, leave About visible until the next photo is ready.
  const [skillsReady, setSkillsReady] = useState(false)
  const showSkills = mode.icon === 'code' && skillsReady
  const guide = useRef<HTMLDivElement>(null)
  const orbit = useRef({ angle: Math.PI / 4, tilt: paths.profile.tilt, speed: paths.profile.direction })

  return (
    <section id="stage" aria-label={mode.title} data-mode={mode.icon}>
      <div className="art">
        <div className="halo" aria-hidden="true">
          <span className="halo-trace" />
        </div>
        <div className="orbit orbit-back" ref={guide} aria-hidden="true"><OrbitLine /></div>
        <Portrait kind="profile" active={!showSkills}/>
        {(props.warmSkills || mode.icon === 'code' || skillsReady) &&
          <Portrait kind="code" active={showSkills} onReady={() => setSkillsReady(true)}/>}
        <div className="orbit orbit-front" aria-hidden="true"><OrbitLine /></div>
        <AnimatePresence mode="wait" initial={false}>
          <OrbitCards key={mode.icon} {...props} guide={guide} orbit={orbit} />
        </AnimatePresence>
      </div>
    </section>
  )
}
