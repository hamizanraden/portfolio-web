import { useLayoutEffect, useRef } from 'react'
import { useCopy } from './data'
import './orbitRail.css'

export default function OrbitRail({ links, active, onChange }: { links: string[][], active: number, onChange: (index: number) => void }) {
  const { rail } = useCopy()
  const nav = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const track = nav.current!.querySelector<HTMLElement>('.rail-fill')!
    const profile = document.getElementById('profile')!
    const projects = document.getElementById('projects')!
    const partners = document.getElementById('partners')!
    const end = document.getElementById('contact')!
    let previous = -1
    let stops: number[] = []

    function update() {
      const y = Math.max(0, window.scrollY)
      const position = stops.reduce((total, stop, i) => {
        const start = stops[i - 1] ?? 0
        return total + Math.min(1, Math.max(0, (y - start) / Math.max(1, stop - start)))
      }, 0)
      track.style.transform = `scaleY(${position / stops.length})`
      // Keep Projects active through its long pinned animation.
      const current = y >= stops[3] - window.innerHeight * .45 ? 4 : y >= stops[2] - window.innerHeight * .45 ? 3 : Math.min(2, Math.round(position))
      if (current !== previous) {
        previous = current
        onChange(current)
      }
    }

    function measure() {
      const max = document.documentElement.scrollHeight - window.innerHeight
      stops = [profile, projects, partners, end].map(el => Math.min(max, el.getBoundingClientRect().top + window.scrollY))
      update()
    }

    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    observer.observe(profile)
    observer.observe(projects)
    observer.observe(partners)
    observer.observe(end)
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', update)
    }
  }, [onChange])

  return (
    <nav className="orbit-rail" ref={nav} aria-label={rail.label}>
      <div className="rail-fill" aria-hidden="true"/>
      {links.map(([id, label], i) => (
        <a key={id} href={'#' + id} aria-label={label} aria-current={active === i ? 'location' : undefined}>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  )
}
