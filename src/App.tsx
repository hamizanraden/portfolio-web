import { useReducedMotion } from './shared/useReducedMotion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import BlurText from './ui/BlurText'
import type { Language, Mode } from './content/data'
import {
  Fragment,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from 'react'
import { translations, CopyContext, socialProfiles, email } from './content/data'
import Header from './features/navigation/Header'
import ProjectOrbit from './features/hero/ProjectOrbit'
import ProfileSection from './features/profile/ProfileSection'
import { useDeferredSections } from './app/useDeferredSections'

const number = (n: number) => String(n).padStart(2, '0')
const MODE_DURATION = 12000

function Details({ mode }: { mode: Mode }) {
  return (
    <>
      <dl>
        {Object.entries(mode.details).map(([label, value]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Fragment>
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
  const toggleSound = useCallback(() => setMuted((value) => !value), [])
  const { sections, loadFailed, requestSections } = useDeferredSections()
  const pendingFolder = useRef(false)
  const [language, setLanguage] = useState<Language>('en')
  const copy = translations[language]
  const { modes } = copy
  useEffect(() => {
    document.documentElement.lang = language
    document.title = 'Raden Hamizan Rizky Kusuma | ' + copy.title
  }, [language, copy])
  const [selected, setSelected] = useState(0)
  const [warmSkills, setWarmSkills] = useState(false)
  const [dialog, setDialog] = useState(false)
  const trigger = useRef<HTMLElement | null>(null)
  const reduce = useReducedMotion()
  const mode = modes[selected]

  function showDialog() {
    if (mode.icon === 'profile') {
      const section = document.getElementById('profile')
      section?.focus({ preventScroll: true })
      section?.scrollIntoView()
      return
    }
    trigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    requestSections.current()
    setDialog(true)
  }

  const hero = useRef<HTMLElement>(null)
  const stopScroll = useRef<(() => void) | null>(null)
  useEffect(() => () => stopScroll.current?.(), [])

  function scrollToFolder(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    if (!sections) {
      pendingFolder.current = true
      requestSections.current()
      return
    }
    startFolderScroll(sections)
  }

  useLayoutEffect(() => {
    if (!sections) return
    if (pendingFolder.current) {
      pendingFolder.current = false
      startFolderScroll(sections)
    }
  }, [sections])

  function startFolderScroll({ gsap, landingStart }: typeof import('./app/Sections')) {
    const projects = document.getElementById('projects')!
    stopScroll.current?.()
    const hash = '#project-folder'
    const finish = (behavior: ScrollBehavior = 'instant') => {
      projects.scrollIntoView({ block: 'end', behavior })
      projects.focus({ preventScroll: true })
      if (location.hash !== hash) history.pushState(null, '', hash)
    }
    if (reduce) return finish()

    const start = window.scrollY
    const events = new AbortController()
    const folderPosition = () => window.scrollY + projects.getBoundingClientRect().bottom - window.innerHeight
    let end = folderPosition()
    window.addEventListener(
      'resize',
      () => {
        end = folderPosition()
      },
      { signal: events.signal },
    )
    // Reserve a single beat for the whole stack.
    const runway = projects.offsetHeight - window.innerHeight
    const remaining = end - start
    if (remaining <= 0) {
      events.abort()
      return finish('smooth')
    }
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
      const exitSpeed = ((landingDistance / landingTime) * duration) / approach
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
    const warmup = window.setTimeout(() => {
      if (!document.hidden && section.getBoundingClientRect().bottom > 0) setWarmSkills(true)
    }, MODE_DURATION - 3000)
    const timer = window.setInterval(() => {
      if (document.hidden || section.getBoundingClientRect().bottom <= 0) return
      if (section.querySelector('.actions :focus-visible, #cards :focus-visible, button:active')) return
      if (
        matchMedia('(hover: hover)').matches &&
        section.querySelector('.actions :hover, #cards button:hover')
      )
        return
      setSelected((i) => (i + 1) % modes.length)
    }, MODE_DURATION)
    return () => {
      window.clearTimeout(warmup)
      window.clearInterval(timer)
    }
  }, [dialog, modes])

  return (
    <CopyContext.Provider value={copy}>
      <Header ready={!!sections} language={language} onLanguage={setLanguage} onProjects={scrollToFolder} />
      <main>
        <section className="hero" ref={hero}>
          <div className="hero-atmosphere" aria-hidden="true">
            <div className="hero-glow" />
            <svg className="hero-waves" viewBox="0 0 800 800" preserveAspectRatio="none">
              {Array.from({ length: 15 }, (_, i) => (
                <path
                  key={i}
                  d={`M -30 ${82 + i * 20} C 245 ${-75 + i * 18} 375 ${310 - i * 21} 830 ${-90 + i * 5}`}
                />
              ))}
              <path className="wave-light" pathLength="100" d="M -30 182 C 245 15 375 205 830 -65" />
              <path className="wave-light" pathLength="100" d="M -30 122 C 245 -39 375 268 830 -80" />
            </svg>
            <div className="hero-dust" />
          </div>
          <div className="profile">
            <section className="info">
              <div id="content">
                <strong className="mode">
                  Mode {number(selected + 1)} // {mode.label}
                </strong>
                <BlurText text="RADEN HAMIZAN RIZKY KUSUMA" />
                <div className="mode-text">
                  {modes.map((item) => (
                    <div key={item.icon} aria-hidden={item !== mode}>
                      <h2>{item.heading}</h2>
                      <p>{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="actions">
                <a id="more" className="primary" href="#project-folder" onClick={scrollToFolder}>
                  {copy.myProject}
                  <ArrowRight />
                </a>
                <a className="contact-link" href="#contact">
                  {copy.contact} <ArrowDown />
                </a>
              </div>
            </section>
          </div>
          <ProjectOrbit warmSkills={warmSkills} mode={mode} onDetails={() => showDialog()} />
        </section>
        <div className="section-blend" aria-hidden="true">
          <div className="blend-field">
            <div className="hero-dust" />
            <svg className="hero-waves lower-waves" viewBox="0 0 1200 600" preserveAspectRatio="none">
              {Array.from({ length: 15 }, (_, i) => (
                <path
                  key={i}
                  d={`M -20 ${100 + i * 13} C 320 ${555 - i * 20} 690 ${110 + i * 24} 1220 ${380 + i * 9}`}
                />
              ))}
              <path className="wave-light" pathLength="100" d="M -20 178 C 320 435 690 254 1220 434" />
            </svg>
          </div>
        </div>
        <ProfileSection muted={muted} toggleSound={toggleSound} />
        {sections ? (
          <sections.Sections muted={muted} />
        ) : loadFailed ? (
          <button className="primary" onClick={() => location.reload()}>
            {language === 'id' ? 'Muat ulang halaman' : 'Reload page'}
          </button>
        ) : (
          <>
            <section className="pending-section" id="projects">
              <h2>{copy.projectTitle}</h2>
              {copy.projects.map((project) => (
                <article key={project.preview}>
                  <h3>
                    {project.repo ? (
                      <a href={`https://github.com/hamizanraden/${project.repo}`}>{project.name}</a>
                    ) : (
                      project.name
                    )}{' '}
                    · {project.type}
                  </h3>
                  <p>{project.description}</p>
                </article>
              ))}
            </section>
            <section className="pending-section" id="journey">
              <h2>{copy.rail.journey}</h2>
              <p>{copy.journey.intro}</p>
            </section>
            <section className="pending-section" id="achievements">
              <h2>{copy.rail.awards}</h2>
              <p>{copy.journey.badge} · HIMARPL 2026</p>
            </section>
            <section className="pending-section" id="contact">
              <h2>{copy.contact}</h2>
              <a href={`mailto:${email}`}>{email}</a>
              {Object.entries(socialProfiles).map(([name, url]) => (
                <a key={name} href={url} rel="me">
                  {name}
                </a>
              ))}
            </section>
          </>
        )}
      </main>
      {dialog && sections && (
        <Suspense fallback={null}>
          <sections.Dialog
            title={mode.title}
            onClose={() => {
              setDialog(false)
              requestAnimationFrame(() => (trigger.current ?? document.getElementById('more'))?.focus())
            }}
          >
            <Details mode={mode} />
          </sections.Dialog>
        </Suspense>
      )}
    </CopyContext.Provider>
  )
}
