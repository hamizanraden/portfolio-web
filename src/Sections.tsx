import { lazy, memo, Suspense, useRef, useState } from 'react'
import ProfileSection from './ProfileSection'
import Projects from './Projects'
import { useInView } from 'motion/react'
import './partners.css'
import ContactSection from './ContactSection'

export { gsap } from './pageTransitions'
export { landingStart } from './useFolderIntro'
export const Dialog = lazy(() => import('./ui/Dialog').then(module => ({ default: module.Dialog })))
const PartnerGallery = lazy(() => import('./PartnerGallery'))

function Partners() {
  const ref = useRef<HTMLElement>(null)
  const nearby = useInView(ref, { once: true, margin: '1200px 0px' })
  return <section id="partners" ref={ref} className="partners" tabIndex={-1} aria-labelledby="partner-name">
    {(nearby || location.hash === '#partners' || location.hash === '#contact') &&
      <Suspense fallback={null}><PartnerGallery/></Suspense>}
  </section>
}

export const Sections = memo(function Sections() {
  const [muted, setMuted] = useState(false)
  const toggleSound = () => setMuted(value => !value)
  return (
    <>
      <ProfileSection muted={muted} toggleSound={toggleSound} />
      <div className="section-blend" aria-hidden="true">
        <div className="blend-field project-bridge">
          <div className="hero-dust" />
          <svg className="hero-waves" viewBox="0 0 1200 400" preserveAspectRatio="none">
            {Array.from({ length: 17 }, (_, i) => (
              <path key={i} pathLength="100" className={i === 4 || i === 13 ? 'wave-light' : undefined}
                d={`M -10 ${68 + i * 9} C 350 ${360 - i * 9} 735 ${44 + i * 6} 1210 ${295 - i * 10}`} />
            ))}
          </svg>
        </div>
      </div>
      <Projects muted={muted} />
      <Partners />
      <ContactSection />
    </>
  )
})
