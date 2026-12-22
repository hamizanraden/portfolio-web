import { startTransition, useEffect, useRef, useState } from 'react'

function warmMobileScene() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return (
    matchMedia('(pointer: coarse)').matches &&
    !connection?.saveData &&
    !matchMedia('(prefers-reduced-data: reduce)').matches
  )
}

export function useDeferredSections() {
  const [sections, setSections] = useState<typeof import('./Sections')>()
  const [loadFailed, setLoadFailed] = useState(false)
  const requestSections = useRef<() => void>(() => {})
  useEffect(() => {
    const events = new AbortController()
    let disposed = false
    // Direct navigation bypasses both the idle wait and the proximity check.
    const nativeHero = CSS.supports(
      '(view-timeline-name: --hero) and (animation-range: exit-crossing 0% exit-crossing 100%)',
    )
    const projects = document.getElementById('projects')!
    // Keep React commits and ScrollTrigger measurements off the first swipe.
    // A continuous fling must still mount the scene before it reaches the viewport.
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) load()
      },
      { rootMargin: '320px 0px' },
    )
    let settle: number | undefined
    function settled() {
      if (projects.getBoundingClientRect().top < window.innerHeight + 850) load()
    }
    function onScroll() {
      window.clearTimeout(settle)
      settle = window.setTimeout(settled, 140)
    }
    function load() {
      if (events.signal.aborted) return
      window.clearTimeout(settle)
      nearby.disconnect()
      events.abort()
      import('./Sections')
        .then((bundle) => {
          if (!disposed) startTransition(() => setSections(bundle))
        })
        .catch(() => {
          if (!disposed) setLoadFailed(true)
        })
    }
    function navigate() {
      if (location.hash === '#profile') onScroll()
      else if (location.hash && location.hash !== '#top') load()
    }
    // Start fetching as soon as the portrait is decoded. If a swipe is
    // already in progress, let the proximity or settle handler mount it.
    if (nativeHero && warmMobileScene()) {
      const image = document.querySelector<HTMLImageElement>('.portrait-color')
      image
        ?.decode()
        .then(() => {
          if (events.signal.aborted) return
          return import('./Sections').then(() => {
            if (!events.signal.aborted && window.scrollY === 0) load()
          })
        })
        .catch(() => {
          /* the proximity observer still handles scrolling */
        })
    }
    nearby.observe(projects)
    if (nativeHero) {
      window.addEventListener('scroll', onScroll, { passive: true, signal: events.signal })
    } else {
      // Older browsers need GSAP for the hero itself.
      settle = window.setTimeout(load, 500)
    }
    window.addEventListener('hashchange', navigate, { signal: events.signal })
    requestSections.current = load
    navigate()
    return () => {
      disposed = true
      window.clearTimeout(settle)
      events.abort()
      nearby.disconnect()
    }
  }, [])
  return { sections, loadFailed, requestSections }
}
