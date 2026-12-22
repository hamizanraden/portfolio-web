import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { Menu, X } from 'lucide-react'
import { useReducedMotion } from '../../shared/useReducedMotion'
import { useCopy, type Language } from '../../content/data'
import Icon from '../../ui/Icon'
import OrbitRail from './OrbitRail'
import './navigation.css'

const jakartaTime = () =>
  new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
  })

export default function Header({
  language,
  onLanguage,
  onProjects,
  ready,
}: {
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
    const animation = indicator.animate(
      [
        {
          transformOrigin: 'left center',
          transform: `translate(${old.x - next.x}px,${old.y - next.y}px) scaleX(${old.width / next.width})`,
        },
        { transformOrigin: 'left center', transform: 'none' },
      ],
      { duration: 360, easing: 'cubic-bezier(.2,.78,.26,1.02)' },
    )
    return () => animation.cancel()
  }, [active, open, reduce])
  const links = [
    ['top', copy.home],
    ['profile', copy.rail.profile],
    ['projects', copy.rail.projects],
    ['journey', copy.rail.journey],
    ['achievements', copy.rail.awards],
    ['contact', copy.contact],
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
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    if (!open) return
    const controller = new AbortController()
    const options = { signal: controller.signal }
    const close = () => setOpen(false)
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside, options)
    document.addEventListener('focusin', outside, options)
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') {
          close()
          toggle.current?.focus()
        }
      },
      options,
    )
    window.matchMedia('(max-width: 960px)').addEventListener('change', close, options)
    return () => controller.abort()
  }, [open])
  const [dark, setDark] = useState(true)
  const [time, setTime] = useState('--:--')
  useEffect(() => {
    let timer: number
    function tick() {
      setTime(jakartaTime())
      timer = window.setTimeout(tick, 60000 - (Date.now() % 60000))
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
          <button
            className="menu-toggle"
            ref={toggle}
            aria-controls="main-links"
            aria-expanded={open}
            aria-label={open ? copy.close : copy.navigation}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav id="main-links" aria-label={copy.navigation} data-open={open}>
            {links.map(([id, label], index) => (
              <a
                key={id}
                href={id === 'projects' ? '#project-folder' : '#' + id}
                aria-current={active === index ? 'location' : undefined}
                onClick={(event) => {
                  setOpen(false)
                  if (id === 'projects') onProjects(event)
                }}
              >
                {active === index && <span className="nav-indicator" />}
                {label}
              </a>
            ))}
          </nav>
          <div className="tools">
            <time>{time} WIB</time>
            <div className="languages" role="group" aria-label={copy.language}>
              {(['en', 'id'] as const).map((code) => (
                <button
                  key={code}
                  lang={code}
                  aria-pressed={language === code}
                  aria-label={code === 'en' ? 'English' : 'Bahasa Indonesia'}
                  onClick={() => onLanguage(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button id="theme" aria-label={dark ? copy.light : copy.dark} onClick={() => setDark(!dark)}>
              <Icon name={dark ? 'sun' : 'moon'} />
            </button>
          </div>
        </div>
      </header>
      <OrbitRail key={String(ready)} links={links} active={active} onChange={setActive} />
    </>
  )
}
