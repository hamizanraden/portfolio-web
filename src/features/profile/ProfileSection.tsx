import { FileCode2, Gamepad2, Move, Volume2, VolumeX } from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'
import { useCopy } from '../../content/data'
import Keychain from './Keychain'
import { createKeychainSound } from './keychainSound'
import './profile.css'

const tools = [
  ['JavaScript', null],
  ['TypeScript', null],
  ['PHP', null],
  ['Python', null],
  ['C++', null],
  ['React', null],
  ['Laravel', null],
  ['Blade', FileCode2],
  ['Tailwind CSS', null],
  ['MySQL', null],
  ['Vite', null],
  ['Streamlit', null],
  ['Phaser', Gamepad2],
  ['Figma', null],
] as const

// Keep the labels and icon slots in the initial HTML. Fetch the SVG paths
// separately so repeat visits can reuse them across portfolio updates.
const ToolList = memo(function ToolList() {
  const list = useRef<HTMLUListElement>(null)
  const [paths, setPaths] = useState<typeof import('../../shared/toolPaths').paths>()
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        import('../../shared/toolPaths')
          .then((module) => setPaths(module.paths))
          .catch(() => {
            // Labels remain readable if the icon chunk is unavailable.
          })
      },
      { rootMargin: '650px 0px' },
    )
    observer.observe(list.current!)
    return () => observer.disconnect()
  }, [])
  return (
    <ul ref={list}>
      {tools.map(([name, Icon]) => (
        <li key={name}>
          {Icon ? (
            <Icon aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {paths && <path d={paths[name]} />}
            </svg>
          )}
          {name}
        </li>
      ))}
    </ul>
  )
})

type ProfileProps = {
  muted: boolean
  toggleSound: () => void
}

export default memo(function ProfileSection({ muted, toggleSound }: ProfileProps) {
  const { about, modes } = useCopy()
  const [sound] = useState(createKeychainSound)
  useEffect(() => {
    sound.setMuted(muted)
  }, [muted, sound])
  useEffect(() => {
    // Leave the portrait's decode and first paint free of audio-device setup.
    // Interaction handlers below can still unlock sound immediately.
    const portrait = document.querySelector<HTMLImageElement>('[data-portrait="profile"] img')
    let frame = 0,
      idle: number | undefined
    function schedule() {
      frame = requestAnimationFrame(() => {
        const prime = () => {
          if (!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            sound.warm()
          }
        }
        if (typeof requestIdleCallback === 'function') idle = requestIdleCallback(prime, { timeout: 180 })
        else prime()
      })
    }
    if (!portrait || portrait.complete) schedule()
    else portrait.addEventListener('load', schedule, { once: true })
    // Fallback for browsers that suspend the first swing's AudioContext.
    function onPress(event: PointerEvent) {
      if (event.pointerType === 'touch') sound.warm()
      else sound.unlock()
    }
    window.addEventListener('pointerdown', onPress, { passive: true })
    window.addEventListener('pointerup', sound.unlock, { passive: true })
    window.addEventListener('keydown', sound.unlock)
    return () => {
      portrait?.removeEventListener('load', schedule)
      cancelAnimationFrame(frame)
      if (idle !== undefined) window.cancelIdleCallback(idle)
      window.removeEventListener('pointerdown', onPress)
      window.removeEventListener('pointerup', sound.unlock)
      window.removeEventListener('keydown', sound.unlock)
      sound.close()
    }
  }, [sound])
  return (
    <section id="profile" className="about-page" tabIndex={-1} aria-labelledby="about-title">
      <figure className="keychain">
        <Keychain jingle={sound.play} />
        <figcaption>
          <Move size={15} />
          {about.drag}
          <button
            className="chain-sound"
            aria-label={about.sound}
            aria-pressed={!muted}
            title={about.sound}
            onClick={toggleSound}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </figcaption>
      </figure>
      <section className="about-copy">
        <div className="mode">02 &nbsp; // &nbsp; {about.label}</div>
        <h2 id="about-title">
          Raden Hamizan Rizky Kusuma<span>.</span>
        </h2>
        <div className="about-role">{modes[0].heading}</div>
        <p>{about.intro}</p>
        <p>{about.story}</p>
        <h3>{about.tools}</h3>
        <ToolList />
      </section>
    </section>
  )
})
