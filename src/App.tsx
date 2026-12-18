import Projects from './Projects'
import ContactSection from './ContactSection'
import PartnerGallery from './PartnerGallery'
import { gsap } from './pageTransitions'
import { motion, useReducedMotion } from 'motion/react'
import ProfileSection from './ProfileSection'
import { ArrowDown, ArrowRight } from 'lucide-react'
import BlurText from './ui/BlurText'
import { Dialog } from './ui/Dialog'
import type { Language, Mode } from './data'
import { Fragment, useEffect, useRef, useState, type MouseEvent } from 'react'
import { translations, CopyContext, useCopy } from './data'
import { landingStart } from './useFolderIntro'
import Icon from './Icon'
import ProjectOrbit from './ProjectOrbit'
import OrbitRail from './OrbitRail'

const number = (n: number) => String(n).padStart(2, '0')
const jakartaTime = () => new Date().toLocaleTimeString('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit'
})

function Header({ language, onLanguage }: {language: Language, onLanguage: (value: Language) => void}) {
  const copy = useCopy()
  const [dark, setDark] = useState(true)
  const [time, setTime] = useState(jakartaTime)
  useEffect(() => {
    const id = setInterval(() => setTime(jakartaTime()), 10000)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('dark', dark)
  }, [dark])

  return (
    <header>
      <div className="brand-links">
        <a href="#top" className="logo"><b>&gt;_</b>RADEN<span>.DEV</span></a>
        <a className="page-link" href="#profile">{copy.aboutLink}<ArrowDown /></a>
      </div>
      <div className="tools">
        <time>{time} WIB</time>
        <div className="languages" role="group" aria-label={copy.language}>
          {(['en', 'id'] as const).map(code => (
            <button key={code} lang={code} aria-pressed={language === code}
              aria-label={code === 'en' ? 'English' : 'Bahasa Indonesia'}
              onClick={() => onLanguage(code)}>{code.toUpperCase()}</button>
          ))}
        </div>
        <button id="theme" aria-label={dark ? copy.light : copy.dark}
          onClick={() => setDark(!dark)}>
          <Icon name={dark ? 'sun' : 'moon'} />
        </button>
      </div>
    </header>
  )
}

const MODE_DURATION = 12000

function Details({ mode }: {mode: Mode}) {
  return (
    <>
      <dl>
        {Object.entries(mode.details).map(([label, value]) => (
          <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>
        ))}
      </dl>
      <small>{mode.tag}</small>
      <h3>{mode.topic}</h3>
      <p>{mode.copy}</p>
    </>
  )
}

export default function App() {
  const [muted, setMuted] = useState(false)
  const toggleSound = () => setMuted(value => !value)
  const [language, setLanguage] = useState<Language>('en')
  const copy = translations[language]
  const { modes } = copy
  useEffect(() => {
    document.documentElement.lang = language
    document.title = 'Raden Hamizan Rizky Kusuma — ' + copy.title
  }, [language, copy])
  const [selected, setSelected] = useState(0)
  const [dialog, setDialog] = useState(false)
  const trigger = useRef<HTMLElement | null>(null)
  const reduce = useReducedMotion()
  const mode = modes[selected]

  function showDialog() {
    if (mode.icon === 'profile') {
      const section = document.getElementById('profile')
      section?.focus({preventScroll: true})
      section?.scrollIntoView()
      return
    }
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setDialog(true)
  }

  const hero = useRef<HTMLElement>(null)
  const stopScroll = useRef<(() => void) | null>(null)
  useEffect(() => () => stopScroll.current?.(), [])

  function scrollToFolder(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    const projects = document.getElementById('projects')
    if (!projects) return
    event.preventDefault()
    stopScroll.current?.()
    const hash = event.currentTarget.hash
    const finish = () => {
      projects.scrollIntoView({ block: 'end', behavior: 'instant' })
      projects.focus({ preventScroll: true })
      if (location.hash !== hash) history.pushState(null, '', hash)
    }
    if (reduce) return finish()

    const start = window.scrollY
    const events = new AbortController()
    const folderPosition = () => window.scrollY + projects.getBoundingClientRect().bottom - window.innerHeight
    let end = folderPosition()
    window.addEventListener('resize', () => { end = folderPosition() }, { signal: events.signal })
    // Reserve a single beat for the whole stack.
    const runway = projects.offsetHeight - window.innerHeight
    const remaining = end - start
    const landingDistance = Math.max(1, runway * (1 - landingStart))
    const approach = Math.max(0, remaining - landingDistance)
    const landingTime = 1.32
    const journey = { progress: 0 }
    const scroll = gsap.timeline({
      onUpdate() {
        window.scrollTo({ top: start + (end - start) * journey.progress, behavior: 'instant' })
      },
      onComplete() {
        events.abort()
        stopScroll.current = null
        finish()
      },
    })
    if (approach > 0) {
      const duration = Math.min(1.95, approach / 1700)
      // Match the next tween's velocity instead of easing to a stop at the folder.
      const exitSpeed = (landingDistance / landingTime) * duration / approach
      scroll.to(journey, {
        progress: approach / remaining,
        duration,
        ease: (t: number) => t * t * (3 - 2 * t - exitSpeed * (1 - t)),
      })
    }
    scroll.to(journey, {
      progress: 1,
      duration: landingTime * Math.min(1, Math.max(0, remaining / landingDistance)),
      ease: 'none',
    })
    const cancel = () => {
      scroll.kill()
      events.abort()
      stopScroll.current = null
    }
    stopScroll.current = cancel
    for (const name of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(name, cancel, { passive: true, signal: events.signal })
    }
  }
  useEffect(() => {
    const section = hero.current
    if (!section || dialog) return
    const timer = window.setInterval(() => {
      if (document.hidden || section.getBoundingClientRect().bottom <= 0) return
      if (section.querySelector('.actions :focus-visible, #cards :focus-visible, button:active')) return
      if (matchMedia('(hover: hover)').matches && section.querySelector('.actions :hover, #cards button:hover')) return
      setSelected(i => (i + 1) % modes.length)
    }, MODE_DURATION)
    return () => window.clearInterval(timer)
  }, [dialog, modes])

  return (
    <CopyContext.Provider value={copy}>
      <Header language={language} onLanguage={setLanguage} />
      <OrbitRail />
      <main>
      <section className="hero" ref={hero}>
        <div className="hero-atmosphere" aria-hidden="true">
          <div className="hero-glow" />
          <svg className="hero-waves" viewBox="0 0 800 800" preserveAspectRatio="none">
            {Array.from({ length: 15 }, (_, i) => (
              <path key={i} d={`M -30 ${82 + i * 20} C 245 ${-75 + i * 18} 375 ${310 - i * 21} 830 ${-90 + i * 5}`} />
            ))}
            <path className="wave-light" pathLength="100" d="M -30 182 C 245 15 375 205 830 -65" />
            <path className="wave-light" pathLength="100" d="M -30 122 C 245 -39 375 268 830 -80" />
          </svg>
          <div className="hero-dust" />
        </div>
        <div className="profile">
          <section className="info">
            <div id="content">
              <strong className="mode">Mode {number(selected + 1)} // {mode.label}</strong>
              <BlurText text="RADEN HAMIZAN RIZKY KUSUMA" />
              <div className="mode-text">
                {modes.map(item => (
                  <motion.div key={item.icon} aria-hidden={item !== mode}
                    initial={false}
                    animate={{ opacity: item === mode ? 1 : 0, y: reduce || item === mode ? 0 : 8 }}
                    transition={{ duration: reduce ? 0 : item === mode ? 0.4 : 0.14 }}>
                    <h2>{item.heading}</h2>
                    <p>{item.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="actions">
              <a id="more" className="primary" href="#project-folder" onClick={scrollToFolder}>{copy.myProject}<ArrowRight /></a>
              <a className="contact-link" href="#contact">{copy.contact} <ArrowDown /></a>
            </div>
          </section>
        </div>
        <ProjectOrbit mode={mode} onDetails={() => showDialog()} />
      </section>
      <div className="section-blend" aria-hidden="true">
        <div className="blend-field">
          <div className="hero-dust" />
          <svg className="hero-waves lower-waves" viewBox="0 0 1200 600" preserveAspectRatio="none">
            {Array.from({ length: 15 }, (_, i) => (
              <path key={i} d={`M -20 ${100 + i * 13} C 320 ${555 - i * 20} 690 ${110 + i * 24} 1220 ${380 + i * 9}`} />
            ))}
            <path className="wave-light" pathLength="100" d="M -20 178 C 320 435 690 254 1220 434" />
          </svg>
        </div>
      </div>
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
      <PartnerGallery />
      <ContactSection />
      </main>
      {dialog && (
        <Dialog title={mode.title}
          onClose={() => {
            setDialog(false)
            requestAnimationFrame(() => (trigger.current ?? document.getElementById('more'))?.focus())
          }}>
          <Details mode={mode} />
        </Dialog>
      )}
    </CopyContext.Provider>
  )
}
