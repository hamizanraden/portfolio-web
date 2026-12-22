import { memo } from 'react'
import { usePageTransitions } from './pageTransitions'
import Projects from '../features/projects/Projects'
import Journey from '../features/journey/Journey'
import Achievements from '../features/achievements/Achievements'
import ContactSection from '../features/contact/ContactSection'

export { gsap } from './pageTransitions'
export { landingStart } from '../features/projects/useFolderIntro'
export { Dialog } from '../ui/Dialog'

export const Sections = memo(function Sections({ muted }: { muted: boolean }) {
  usePageTransitions()
  return (
    <>
      <div className="section-blend" aria-hidden="true">
        <div className="blend-field project-bridge">
          <div className="hero-dust" />
          <svg className="hero-waves" viewBox="0 0 1200 400" preserveAspectRatio="none">
            {Array.from({ length: 17 }, (_, i) => (
              <path
                key={i}
                pathLength="100"
                className={i === 4 || i === 13 ? 'wave-light' : undefined}
                d={`M -10 ${68 + i * 9} C 350 ${360 - i * 9} 735 ${44 + i * 6} 1210 ${295 - i * 10}`}
              />
            ))}
          </svg>
        </div>
      </div>
      <Projects muted={muted} />
      <Journey />
      <Achievements />
      <ContactSection />
    </>
  )
})
