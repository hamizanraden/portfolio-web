import { FileCode2, Gamepad2, Move, Volume2, VolumeX } from 'lucide-react'
import {
  siAlpinedotjs, siCplusplus, siFigma, siGodotengine, siGsap, siJavascript,
  siLaravel, siLeaflet, siMysql, siPhp, siPlotly, siPython, siReact,
  siStreamlit, siTailwindcss, siTypescript, siVite,
} from 'simple-icons'
import { memo, useEffect, useState } from 'react'
import { useCopy } from './data'
import Keychain from './Keychain'
import { warmAudio } from './audio'
import { createKeychainSound } from './keychainSound'
import './profile.css'

const tools = [
  ['JavaScript', siJavascript], ['TypeScript', siTypescript], ['PHP', siPhp],
  ['Python', siPython], ['C++', siCplusplus], ['React', siReact],
  ['Laravel', siLaravel], ['Blade', FileCode2], ['Alpine.js', siAlpinedotjs],
  ['Tailwind CSS', siTailwindcss], ['MySQL', siMysql], ['Vite', siVite],
  ['GSAP', siGsap], ['Leaflet', siLeaflet], ['Streamlit', siStreamlit],
  ['Plotly', siPlotly], ['Phaser', Gamepad2], ['Godot', siGodotengine], ['Figma', siFigma],
] as const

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
    let cancelWarmup: (() => void) | undefined
    let frame = 0, idle: number | undefined
    function schedule() {
      frame = requestAnimationFrame(() => {
        idle = window.requestIdleCallback?.(() => {
          if (!document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            cancelWarmup = warmAudio(sound.prepare)
          }
        })
      })
    }
    if (!portrait || portrait.complete) schedule()
    else portrait.addEventListener('load', schedule, { once: true })
    // Fallback for browsers that suspend the first swing's AudioContext.
    window.addEventListener('pointerdown', sound.unlock, { passive: true })
    window.addEventListener('pointerup', sound.unlock, { passive: true })
    window.addEventListener('keydown', sound.unlock)
    return () => {
      portrait?.removeEventListener('load', schedule)
      cancelWarmup?.()
      cancelAnimationFrame(frame)
      if (idle !== undefined) window.cancelIdleCallback(idle)
      window.removeEventListener('pointerdown', sound.unlock)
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
          <Move size={15} />{about.drag}
          <button className="chain-sound" aria-label={about.sound} aria-pressed={!muted}
            title={about.sound} onClick={toggleSound}>
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </figcaption>
      </figure>
      <section className="about-copy">
        <div className="mode">02 &nbsp; // &nbsp; {about.label}</div>
        <h2 id="about-title">Raden Hamizan Rizky Kusuma<span>.</span></h2>
        <div className="about-role">{modes[0].heading}</div>
        <p>{about.intro}</p>
        <p>{about.story}</p>
        <h3>{about.tools}</h3>
        <ul>
          {tools.map(([name, Icon]) => (
            <li key={name}>
              {'path' in Icon
                ? <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={Icon.path}/></svg>
                : <Icon aria-hidden="true"/>}
              {name}
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
})
