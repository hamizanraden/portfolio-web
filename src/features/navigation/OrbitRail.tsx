import { useLayoutEffect, useRef } from 'react'
import { useCopy } from '../../content/data'
import './orbitRail.css'

export default function OrbitRail({
  links,
  active,
  onChange,
}: {
  links: string[][]
  active: number
  onChange: (index: number) => void
}) {
  const { rail } = useCopy()
  const nav = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const track = nav.current!.querySelector<HTMLElement>('.rail-fill')!
    const sections = Array.from(nav.current!.querySelectorAll('a'))
      .slice(1)
      .map((link) => document.getElementById(link.hash.slice(1))!)
    let threshold = 0
    let frame = 0
    let y = 0
    let previous = -1
    let stops: number[] = []

    function update() {
      frame = 0
      const position = stops.reduce((total, stop, i) => {
        const start = stops[i - 1] ?? 0
        return total + Math.min(1, Math.max(0, (y - start) / Math.max(1, stop - start)))
      }, 0)
      track.style.transform = `scaleY(${position / stops.length})`
      // Keep Projects active through its long pinned animation.
      const current = stops.filter((stop) => y >= stop - threshold).length
      if (current !== previous) {
        previous = current
        onChange(current)
      }
    }

    function schedule() {
      y = Math.max(0, window.scrollY)
      if (!frame) frame = requestAnimationFrame(update)
    }

    function measure() {
      threshold = window.innerHeight * 0.45
      const max = document.documentElement.scrollHeight - window.innerHeight
      stops = sections.map((el) => Math.min(max, el.getBoundingClientRect().top + window.scrollY))
      schedule()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    sections.forEach((element) => observer.observe(element))
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', schedule)
    }
  }, [onChange])

  return (
    <nav className="orbit-rail" ref={nav} aria-label={rail.label}>
      <div className="rail-fill" aria-hidden="true" />
      {links.map(([id, label], i) => (
        <a key={id} href={'#' + id} aria-label={label} aria-current={active === i ? 'location' : undefined}>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
