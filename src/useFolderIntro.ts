import { frameBudget } from './frameBudget'
import { gsap, nativeScene, ScrollTrigger } from './pageTransitions'
import { type RefObject, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
function smooth(v: number) {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
// Start the leading cover below the viewport, before the section pins.
export const landingStart = .74
const leadIn = .084

// Each step is one cover along the ribbon. The two turns are outside
// the frame so the near and far runs can cross without flipping the art.
const track = [
  // x, y, projected width, roll, yaw
  [.18,1.15,.125,-69,12],
  [.22,.94,.125,-61,12],
  [.29,.75,.13,-47,9],
  [.39,.61,.13,-28,6],
  [.51,.53,.13,-15,3],
  [.64,.48,.135,-9,0],
  [.78,.45,.14,-4,-9],
  [.92,.44,.15,1,-19],
  [1.065,.46,.18,7,-38],
  [1.24,.49,.26,5,0],
  [1.05,.51,.32,5,-40],
  [.79,.525,.36,2,-23],
  [.43,.52,.39,-3,5],
  [.07,.5,.35,4,29],
  [-.22,.46,.27,6,48],
  [-.13,.41,.17,-13,24],
  [.02,.37,.145,-13,16],
  [.16,.34,.14,-12,10],
  [.30,.31,.14,-12,7],
  [.44,.28,.14,-12,4],
  [.58,.25,.14,-12,0],
  [.72,.22,.14,-12,-5],
  [.86,.19,.14,-12,-10],
  [1,.16,.14,-12,-14],
  [1.14,.13,.14,-12,-18],
]

function sample(step: number, path = track) {
  const i = Math.min(path.length - 2, Math.floor(step))
  const t = step - i
  const a = path[Math.max(0,i-1)], b = path[i], c = path[i+1], d = path[Math.min(path.length-1,i+2)]
  return b.map((v,k) => {
    const start = (c[k]-a[k])/2, end = (d[k]-v)/2
    return mix(v,c[k],smooth(t)) + t*(1-t)*((1-t)*start-t*end)
  })
}

export function useFolderIntro(section: RefObject<HTMLElement | null>, mounted: boolean, index: number, filter: string, reduce: boolean, onLand: (action: 'slide' | 'land') => void) {
  const fan = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(false)
  const playLanding = useEffectEvent(onLand)
  // Read the latest selection without rebuilding ScrollTrigger on every hover.
  const selectedIndex = useEffectEvent(() => index)

  useLayoutEffect(() => {
    if (!mounted) return
    const scene = section.current!
    const root = fan.current!
    if (reduce) {
      scene.removeAttribute('data-orbit')
      return
    }
    const pin = scene.querySelector<HTMLElement>('.project-pin')!
    const sky = pin.querySelector<HTMLElement>('.project-sky')!
    const sheets = Array.from(root.querySelectorAll<HTMLButtonElement>('button.work-sheet'))
    const copies = Array.from(root.querySelectorAll<HTMLElement>('.ribbon-copy'))
    const caption = root.querySelector<HTMLElement>('.orbit-caption')!
    const info = pin.querySelector<HTMLElement>('.work-copy')!
    const flap = root.querySelector<HTMLElement>('.work-flap')!
    const skyLayers = Array.from(sky.children) as (HTMLElement | SVGElement)[]
    const count = sheets.length
    const landingSpan = .965 - landingStart
    const bendStart = 20
    const landingStep = 24
    const speed = (bendStart + copies.length) / (landingStart + leadIn)
    const folderTrack = track.slice(0, 15)
    const folder = Array.from(root.querySelectorAll<HTMLElement>('.work-back,.work-cover'))
    const revealTargets = [pin.querySelector<HTMLElement>('.project-glow')!, ...folder]
    const impacts = new Map<HTMLElement, Animation>()
    function receive() {
      const drop = Math.min(7, cardHeight * .032)
      const tilt = 1.45
      for (const part of [...folder, ...sheets.filter(sheet => !sheet.disabled)]) {
        impacts.get(part)?.cancel()
        impacts.set(part, part.animate([
          { translate: '0 0', rotate: '0deg' },
          { translate: `0 ${drop}px`, rotate: `${tilt}deg`, offset: .22 },
          { translate: `0 ${-drop * .33}px`, rotate: `${-tilt * .47}deg`, offset: .53 },
          { translate: `0 ${drop * .12}px`, rotate: `${tilt * .14}deg`, offset: .79 },
          { translate: '0 0', rotate: '0deg' },
        ], { duration: 245, easing: 'ease-out' }))
      }
      playLanding('land')
    }
    const limited = frameBudget()
    let lastSky = -Infinity
    let perspective = 650
    const hidden = new Set<HTMLElement>()
    const settled = new Set<HTMLElement>()
    function hide(sheet: HTMLElement) {
      if (hidden.has(sheet)) return
      hidden.add(sheet)
      sheet.style.setProperty('--alpha', '0')
      sheet.setAttribute('data-parked', '')
    }
    let lastReveal = -1
    let received = 0
    let last = -1
    let finished = false
    let width = 0, height = 0, cardWidth = 0, cardHeight = 0, originX = 0, originY = 0

    // Only the sticky runway drives the intro. On short screens the extra
    // scroll through the filters and folder belongs to the interactive view.
    function runway() {
      return Math.max(1, scene.offsetHeight - pin.offsetHeight)
    }

    function progress() {
      const offset = -scene.getBoundingClientRect().top
      const distance = runway()
      return offset >= distance - 1 ? 1 : Math.max(-leadIn, offset / distance)
    }

    function headAt(p: number) {
      // One moving ribbon. Match its speed at the turn and advance far
      // enough for the last sheet to reach the folder, even after filtering.
      const progress = clamp((p - landingStart) / landingSpan)
      const distance = count - 1 + landingStep - bendStart
      return speed * (Math.min(p, landingStart) + leadIn)
        + distance * progress
        + (speed * landingSpan - distance) * progress * (1 - progress) ** 2
    }

    function pose(step: number, head: number, copy: boolean, side: number, tucked: boolean, depth: number) {
      const entryBlend = smooth(head / 4)
      const portrait = clamp((height / width - .8) / 1.25)
      const zoom = 1 + portrait * .52
      const pathStep = copy ? step : Math.min(step, landingStep)
      const [u,v,w,roll,turn] = sample(pathStep, copy ? track : folderTrack)
      const entry = 1 - smooth((step - 3) / 2)
      const pathX = (u - .5) * zoom + .5 + entry * portrait * .16
      const pathY = v - entry * mix(.18, portrait * (v - .59) * .55, entryBlend)
      // Only fan out at the lip of the folder. Each following sheet
      // passes through the exact same points one step later.
      const t = copy ? 0 : smooth((pathStep - 22.35) / 1.65)
      // Expand to the final fan size only inside the folder.
      const settle = copy ? 0 : smooth(pathStep - 23)
      const scale = mix(w * width * zoom / cardWidth, tucked ? .74 : side ? .91 : 1, settle)
      const dx = width * pathX - originX + side * .36 * cardWidth * t
      const dy = height * pathY - originY + scale * cardHeight * .25 * (1-t)
        + (tucked ? .58 : side ? .21 : 0) * cardHeight * t
      const tilt = mix(roll, side * 17, t)
      const yaw = turn * (1-t)
      // Cross the title plane only at the off-screen turns.
      const front = pathStep >= 9 && pathStep < 14
      const layer = front ? 30 : 10
      const z = !copy && pathStep >= 16 ? depth : layer + Math.round(w * 40)
      const shade = step < 9 ? smooth((step - 2) / 2) * (1 - smooth((step - 6) / 2)) : 0
      const entering = smooth(step / (.45 + portrait * .65))
      return {
        transform: `translate3d(${dx.toFixed(2)}px,${dy.toFixed(2)}px,0) perspective(${perspective}px) rotate(${tilt.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
        opacity: entering * (tucked ? 1 - smooth((t - .58) / .42) : 1),
        filter: shade ? `brightness(${1 - shade * .48})` : 'none',
        z, corner: mix(.65, 2.4, t) + 'cqw',
      }
    }

    // On touch screens the browser can follow the sticky section's scroll
    // timeline directly. Keep GSAP for desktop smoothing and older browsers.
    const timeline = nativeScene() ? new ViewTimeline({ subject: scene }) : null
    let background: Animation[] = []
    function syncBackground() {
      if (!timeline) return
      background.forEach(a => a.cancel())
      const moves = [
        { transform: ['translate(-6%, 5%)', 'translate(2%, -5%)'] },
        { translate: ['0 6%', '0 -6%'] },
        { translate: ['5% -10%', '-5% 7%'] },
      ]
      background = skyLayers.map((layer, i) => layer.animate(moves[i], {
        timeline, fill: 'both', rangeStart: 'contain 0px', rangeEnd: 'contain ' + distancePx + 'px',
        easing: 'cubic-bezier(.333333,0,.666667,1)',
      }))
    }
    const flights = new Map<HTMLElement, Animation>()
    const poses = new Map<number, ReturnType<typeof pose>>()
    const layers = new Map<HTMLElement, number>()
    let geometry = ''
    function clearFlights() {
      flights.forEach(animation => animation.cancel())
      flights.clear()
      layers.clear()
    }
    // Invert the varying speed at the bend once per sampled step.
    const offsets: number[] = []
    const resolution = 3
    function offsetAt(head: number) {
      const key = Math.round(head * resolution)
      if (offsets[key] !== undefined) return offsets[key]
      let lo = -leadIn, hi = .965
      for (let i = 0; i < 18; i++) {
        const mid = (lo + hi) / 2
        if (headAt(mid) < head) lo = mid
        else hi = mid
      }
      return offsets[key] = (hi + leadIn) / (1 + leadIn)
    }
    let sceneTop = 0
    let distancePx = 0
    function fly(sheet: HTMLElement, delay: number, copy: boolean, side: number, tucked: boolean, depth: number) {
      const frames: Keyframe[] = []
      const start = offsetAt(delay)
      const span = offsetAt(delay + landingStep) - start
      for (let i = 0; i <= landingStep * resolution; i++) {
        const step = i / resolution
        const head = step + delay
        // Most points are identical across every card. Only the first
        // few positions and the final turn depend on the individual sheet.
        const shared = head >= 4 && step < 22.35
        const key = copy && step > 13 ? -i : i
        let value = shared ? poses.get(key) : undefined
        if (!value) {
          value = pose(step, head, copy, side, tucked, depth)
          if (shared) poses.set(key, value)
        }
        const { transform, opacity, filter } = value
        const frame: Keyframe = { offset: (offsetAt(head) - start) / span, transform }
        if (step <= 1.34 || step >= 23) frame.opacity = copy && step === landingStep ? 0 : opacity
        if (step === 0 || (step >= 2 && step <= 8) || step === landingStep) frame.filter = filter
        frames.push(frame)
      }
      const startPx = (start * (1 + leadIn) - leadIn) * distancePx
      const endPx = startPx + span * (1 + leadIn) * distancePx
      flights.set(sheet, sheet.animate(frames, {
        timeline, fill: 'both', rangeStart: 'contain ' + startPx + 'px',
        rangeEnd: 'contain ' + endPx + 'px',
      }))
    }

    function draw(p: number, force = false) {
      if (!force && p === last) return
      if (finished && p < .98) force = true
      if (force) settled.clear()
      const end = p >= .98
      // Scope animated values to their consumers, not every descendant of the scene.
      const now = performance.now()
      // Under load only the slow background parallax can skip a frame.
      if (!timeline && (force || end || p <= 0 || !limited(now) || now - lastSky >= 32)) {
        const journey = smooth(p).toFixed(4)
        for (const layer of skyLayers) layer.style.setProperty('--journey', journey)
        lastSky = now
      }
      if (force || end !== finished) {
        finished = end
        scene.toggleAttribute('data-orbit', !end)
        setDone(end)
      }
      if (end) {
        for (const sheet of hidden) sheet.removeAttribute('data-parked')
        hidden.clear()
        if (flights.size) clearFlights()
        last = p
        return
      }

      const reveal = smooth((p - .665) / (landingStart - .665))
      const hinge = reveal * (1 - smooth((p - .93) / .05))
      if (force || reveal !== lastReveal) {
        lastReveal = reveal
        for (const target of revealTargets) target.style.setProperty('--reveal', String(reveal))
      }
      if (force || (p !== last && Math.max(last, p) >= .665)) {
        flap.style.setProperty('--hinge', -32 * hinge + 'deg')
        info.style.setProperty('--copy', String(smooth((p - .84) / .135)))
      }
      if (force || (p !== last && Math.max(last, p) >= .54 && Math.min(last, p) <= .655)) {
        caption.style.setProperty('--intro', String(1 - smooth((p - .54) / .115)))
      }

      const head = headAt(p)
      function place(sheet: HTMLElement, step: number, copy: boolean, side = 0, tucked = false, depth = 1) {
        if (timeline) {
          if (!flights.has(sheet)) {
            // Only compile nearby flights. The first two are prepared before
            // the ribbon enters, and fast seeks still reveal every visible card.
            if (step < -1.5) {
              hide(sheet)
              return
            }
            if (hidden.delete(sheet)) sheet.removeAttribute('data-parked')
            fly(sheet, Math.round(head - step), copy, side, tucked, depth)
          }
          // Layer crossings happen outside the viewport. Only the lip changes radius.
          const z = !copy && step >= 16 ? depth : step >= 9 && step < 14 ? 30 : 10
          if (layers.get(sheet) !== z) {
            layers.set(sheet, z)
            sheet.style.setProperty('--depth', String(z))
          }
          if (!copy && (step >= 22.35 || force || last > p)) {
            const corner = mix(.65, 2.4, smooth((step - 22.35) / 1.65)) + 'cqw'
            if (sheet.style.getPropertyValue('--corner') !== corner) sheet.style.setProperty('--corner', corner)
          }
          return
        }
        if (step <= 0 || ((copy || tucked) && step >= landingStep)) {
          hide(sheet)
          return
        }
        if (hidden.delete(sheet)) sheet.removeAttribute('data-parked')
        if (step >= landingStep && !force) {
          if (settled.has(sheet)) return
          settled.add(sheet)
        } else settled.delete(sheet)
        const frame = pose(step, head, copy, side, tucked, depth)
        sheet.style.setProperty('--shade', frame.filter)
        sheet.style.setProperty('--flight', frame.transform)
        sheet.style.setProperty('--alpha', String(frame.opacity))
        sheet.style.setProperty('--depth', String(frame.z))
        sheet.style.setProperty('--corner', frame.corner)
      }
      copies.forEach((copy,i) => place(copy, head-i, true))
      const active = selectedIndex()
      sheets.forEach((sheet, i) => {
        const position = (i - active + count) % count
        const side = position === 0 ? 0 : position === 1 ? 1 : position === count - 1 ? -1 : 0
        const tucked = position !== 0 && !side
        const order = tucked ? position - 2 : count - (side < 0 ? 3 : side ? 2 : 1)
        place(sheet, head - copies.length - order, false, side, tucked, tucked ? 1 : side ? 2 : 3)
      })
      // Trigger from actual crossings, even when the filter changes the count.
      const arrivals = Math.min(count, Math.max(0, Math.floor(head - copies.length - landingStep + 1.35)))
      if (!force && last >= 0 && arrivals > received && p - last < .08) {
        if (arrivals === count) receive()
        else playLanding('slide')
      }
      if (arrivals < received) impacts.forEach(animation => animation.cancel())
      received = arrivals
      last = p
    }

    function measure() {
      sceneTop = scene.getBoundingClientRect().top + window.scrollY
      distancePx = runway() - 1
      const box = root.getBoundingClientRect()
      const stage = pin.getBoundingClientRect()
      width = stage.width
      perspective = Math.max(650, width * .95)
      height = window.innerHeight
      cardWidth = sheets[0].offsetWidth
      cardHeight = sheets[0].offsetHeight
      originX = box.left - stage.left + sheets[0].offsetLeft + cardWidth / 2
      originY = box.top - stage.top + sheets[0].offsetTop + cardHeight * .75
      root.style.setProperty('--title-x', width / 2 + stage.left - box.left + 'px')
      root.style.setProperty('--title-y', height * .49 + stage.top - box.top + 'px')
      // The last turn sweeps over the folder and curls down into its mouth.
      // Undo the mobile zoom here so the arc stays inside the viewport.
      const portrait = clamp((height / width - .8) / 1.25)
      const zoom = 1 + portrait * .52
      const x = originX / width, y = originY / height
      const top = Math.min(.135 + portrait * .045, y - .23)
      const size = Math.min(.134 + .046 * portrait, height * .24 / width)
      const right = .897 - .037 * portrait
      // Use fewer, wider intervals around the turn. The cards keep their
      // width as the ribbon changes direction, including on narrow screens.
      const arc = [
        [-.12,.62,.18,-22,28],
        [.025,.57+.08*portrait,size,-29,15],
        [.17-.03*portrait,.45+.09*portrait,size,-27,8],
        [.315-.065*portrait,.33+.095*portrait,size,-24,4],
        [.46 - .09*portrait,top+.095+.045*portrait,size,-18,0],
        [.61 - .09*portrait,top+.015+.036*portrait,size,-10,-6],
        [.755 - .025*portrait,top+.02+.028*portrait,size*.96,9,-14],
        [right,top+(y-top)*.36,size*.90,23,-22],
        [mix(right,x,.17),top+(y-top)*.81,size*.92,18,-20],
        [x,y,size,0,0],
        [x,y,size,0,0],
      ]
      folderTrack.splice(15, folderTrack.length, ...arc.map(([u,v,w,r,a]) =>
        [.5 + (u - .5) / zoom, v, w / zoom, r, a]))
      const bounds = [distancePx, width, height, cardWidth, cardHeight, originX, originY].map(n => n.toFixed(1)).join()
      if (timeline && geometry !== bounds) {
        geometry = bounds
        poses.clear()
        syncBackground()
        scene.setAttribute('data-native-flight', '')
        clearFlights()
      }
      draw(progress(), true)
    }

    // Use the first ResizeObserver delivery for native timelines so React
    // doesn't have to synchronously lay out every section during the commit.
    if (!timeline) measure()
    // The compositor already drives each flight on mobile. Only synchronize
    // the layer order, landing sounds and interactive state on scroll.
    let stop: () => void
    if (timeline) {
      let frame = 0
      let next = last
      const update = () => {
        frame = 0
        draw(next)
      }
      const onScroll = () => {
        if (distancePx <= 0) return
        next = Math.max(-leadIn, Math.min(1, (window.scrollY - sceneTop) / distancePx))
        if (!frame && last !== next) frame = requestAnimationFrame(update)
      }
      window.addEventListener('scroll', onScroll, { passive:true })
      stop = () => {
        cancelAnimationFrame(frame)
        window.removeEventListener('scroll', onScroll)
      }
    } else {
      gsap.registerPlugin(ScrollTrigger)
      const playhead = { progress: 0 }
      const tween = gsap.to(playhead, {
        progress: 1, ease: 'none', paused: true,
        onUpdate: () => draw((1 + leadIn) * playhead.progress - leadIn),
      })
      const trigger = ScrollTrigger.create({
        trigger: scene,
        start: () => 'top ' + runway() * leadIn + 'px',
        end: () => 'top -=' + (runway() - 1) + 'px',
        animation: tween,
        scrub: .24,
        onRefresh: measure,
      })
      stop = () => { trigger.kill(); tween.kill() }
    }
    let initialSize = true
    const observer = new ResizeObserver(() => {
      if (timeline) measure()
      else if (!initialSize) ScrollTrigger.refresh()
      initialSize = false
    })
    observer.observe(pin)
    observer.observe(root)
    observer.observe(document.body)
    return () => {
      clearFlights()
      background.forEach(a => a.cancel())
      scene.removeAttribute('data-native-flight')
      observer.disconnect()
      stop()
      impacts.forEach(animation => animation.cancel())
      hidden.forEach(sheet => sheet.removeAttribute('data-parked'))
    }
  }, [filter, reduce, section, mounted])

  return { fan, ready: mounted && (done || reduce) }
}


