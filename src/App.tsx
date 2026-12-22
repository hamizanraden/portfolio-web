import { useReducedMotion } from './useReducedMotion'
import { ArrowDown, ArrowRight, Menu, X } from 'lucide-react'
import BlurText from './ui/BlurText'
import type { Language, Mode } from './data'
import { Fragment, Suspense, startTransition, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { translations, CopyContext, useCopy, socialProfiles, email } from './data'
import Icon from './Icon'
import ProjectOrbit from './ProjectOrbit'
import ProfileSection from './ProfileSection'
import OrbitRail from './OrbitRail'
import './navigation.css'

const number = (n: number) => String(n).padStart(2, '0')
const jakartaTime = () => new Date().toLocaleTimeString('en-GB', {
  timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit'
})

function Header({ language, onLanguage, onProjects, ready }: {
  ready: boolean
  language: Language
  onLanguage: (value: Language) => void
  onProjects: (event: MouseEvent<HTMLAnchorElement>) => void
}) {
  const copy = useCopy()
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const previous = useRef(active)
  useLayoutEffect(() => {
    const from = previous.current
    previous.current = active
    if (from === active || reduce || (!open && matchMedia('(max-width: 960px)').matches)) return
    const links = header.current?.querySelectorAll<HTMLElement>('#main-links a')
    const indicator = links?.[active]?.querySelector<HTMLElement>('.nav-indicator')
    if (!links?.[from] || !indicator) return
    const old = links[from].getBoundingClientRect()
    const next = indicator.getBoundingClientRect()
    if (!next.width) return
    const animation = indicator.animate([
      { transformOrigin: 'left center', transform: `translate(${old.x-next.x}px,${old.y-next.y}px) scaleX(${old.width/next.width})` },
      { transformOrigin: 'left center', transform: 'none' },
    ], { duration: 360, easing: 'cubic-bezier(.2,.78,.26,1.02)' })
    return () => animation.cancel()
  }, [active, open, reduce])
  const links = [
    ['top', copy.home], ['profile', copy.rail.profile], ['projects', copy.rail.projects],
    ['journey', copy.rail.journey], ['achievements', copy.rail.awards], ['contact', copy.contact],
  ]
  useEffect(() => {
    let scrolled = false
    const update = () => {
      const next = window.scrollY > 12
      if (next === scrolled) return
      scrolled = next
      header.current?.classList.toggle('is-scrolled', next)
    }
    update()
    window.addEventListener('scroll', update, {passive:true})
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const options = {signal:controller.signal}
    const close = () => setOpen(false)
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside, options)
    document.addEventListener('focusin', outside, options)
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        close()
        toggle.current?.focus()
      }
    }, options)
    window.matchMedia('(max-width: 960px)').addEventListener('change', close, options)
    return () => controller.abort()
  }, [open])
  const [dark, setDark] = useState(true)
  const [time, setTime] = useState('--:--')
  useEffect(() => {
    let timer: number
    function tick() {
      setTime(jakartaTime())
      timer = window.setTimeout(tick, 60000 - Date.now() % 60000)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])
  useEffect(() => {
    document.body.classList.toggle('dark', dark)
  }, [dark])

  return (
    <>
      <header className="site-header" ref={header}>
        <div className="nav-inner">
          <a href="#top" className="logo" aria-label="RADEN.DEV" onClick={() => setOpen(false)}>
            <b aria-hidden="true">&gt;_</b>RADEN<span>.DEV</span>
          </a>
          <button className="menu-toggle" ref={toggle} aria-controls="main-links" aria-expanded={open}
            aria-label={open ? copy.close : copy.navigation} onClick={() => setOpen(!open)}>
            {open ? <X/> : <Menu/>}
          </button>
          <nav id="main-links" aria-label={copy.navigation} data-open={open}>
            {links.map(([id, label], index) => (
              <a key={id} href={id === 'projects' ? '#project-folder' : '#' + id}
                aria-current={active === index ? 'location' : undefined}
                onClick={event => {
                  setOpen(false)
                  if (id === 'projects') onProjects(event)
                }}>
                {active === index && <span className="nav-indicator" />}
                {label}
              </a>
            ))}
          </nav>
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
        </div>
      </header>
      <OrbitRail key={String(ready)} links={links} active={active} onChange={setActive} />
    </>
  )
}

function warmMobileScene() {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return matchMedia('(pointer: coarse)').matches && !connection?.saveData &&
    !matchMedia('(prefers-reduced-data: reduce)').matches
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
  const toggleSound = useCallback(() => setMuted(value => !value), [])
  const [sections, setSections] = useState<typeof import('./Sections')>()
  const [loadFailed, setLoadFailed] = useState(false)
  const pendingFolder = useRef(false)
  const requestSections = useRef<() => void>(() => {})
  useEffect(() => {
    const events = new AbortController()
    let disposed = false
    // Direct navigation bypasses both the idle wait and the proximity check.
    const nativeHero = CSS.supports('(view-timeline-name: --hero) and (animation-range: exit-crossing 0% exit-crossing 100%)')
    const projects = document.getElementById('projects')!
    // Keep React commits and ScrollTrigger measurements off the first swipe.
    // A continuous fling must still mount the scene before it reaches the viewport.
    const nearby = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) load()
    }, { rootMargin: '320px 0px' })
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
      import('./Sections').then(bundle => {
        if (!disposed) startTransition(() => setSections(bundle))
      }).catch(() => {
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
      image?.decode().then(() => {
        if (events.signal.aborted) return
        return import('./Sections').then(() => {
          if (!events.signal.aborted && window.scrollY === 0) load()
        })
      }).catch(() => { /* the proximity observer still handles scrolling */ })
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
      section?.focus({preventScroll: true})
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

  function startFolderScroll({ gsap, landingStart }: typeof import('./Sections')) {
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
    window.addEventListener('resize', () => { end = folderPosition() }, { signal: events.signal })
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
    const warmup = window.setTimeout(() => {
      if (!document.hidden && section.getBoundingClientRect().bottom > 0) setWarmSkills(true)
    }, MODE_DURATION - 3000)
    const timer = window.setInterval(() => {
      if (document.hidden || section.getBoundingClientRect().bottom <= 0) return
      if (section.querySelector('.actions :focus-visible, #cards :focus-visible, button:active')) return
      if (matchMedia('(hover: hover)').matches && section.querySelector('.actions :hover, #cards button:hover')) return
      setSelected(i => (i + 1) % modes.length)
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
                  <div key={item.icon} aria-hidden={item !== mode}>
                    <h2>{item.heading}</h2>
                    <p>{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="actions">
              <a id="more" className="primary" href="#project-folder" onClick={scrollToFolder}>{copy.myProject}<ArrowRight /></a>
              <a className="contact-link" href="#contact">{copy.contact} <ArrowDown /></a>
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
              <path key={i} d={`M -20 ${100 + i * 13} C 320 ${555 - i * 20} 690 ${110 + i * 24} 1220 ${380 + i * 9}`} />
            ))}
            <path className="wave-light" pathLength="100" d="M -20 178 C 320 435 690 254 1220 434" />
          </svg>
        </div>
      </div>
      <ProfileSection muted={muted} toggleSound={toggleSound} />
      {sections ? <sections.Sections muted={muted} /> : loadFailed ? (
        <button className="primary" onClick={() => location.reload()}>
          {language === 'id' ? 'Muat ulang halaman' : 'Reload page'}
        </button>
      ) : (
        <>
          <section className="pending-section" id="projects">
            <h2>{copy.projectTitle}</h2>
            {copy.projects.map(project => <article key={project.preview}>
              <h3>{project.repo
                ? <a href={`https://github.com/hamizanraden/${project.repo}`}>{project.name}</a>
                : project.name} · {project.type}</h3>
              <p>{project.description}</p>
            </article>)}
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
            {Object.entries(socialProfiles).map(([name, url]) =>
              <a key={name} href={url} rel="me">{name}</a>)}
          </section>
        </>
      )}
      </main>
      {dialog && sections && (
        <Suspense fallback={null}><sections.Dialog title={mode.title}
          onClose={() => {
            setDialog(false)
            requestAnimationFrame(() => (trigger.current ?? document.getElementById('more'))?.focus())
          }}>
          <Details mode={mode} />
        </sections.Dialog></Suspense>
      )}
    </CopyContext.Provider>
  )
}
