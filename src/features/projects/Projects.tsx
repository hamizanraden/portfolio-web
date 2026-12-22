import { lazy, memo, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react'
import { ArrowUpRight, X } from 'lucide-react'
import { useCopy } from '../../content/data'
import ProjectPreview from './ProjectArt'
import type { CSSProperties } from 'react'
import { useFolderSound } from './folderSound'
import { cardTiming, getCardMotion, type FilterPhase, type FolderState, type PageTurn } from './cardMotion'
import { useFolderOrbit } from './useFolderOrbit'
import { useFolderIntro } from './useFolderIntro'
import { gsap } from '../../app/pageTransitions'
import './projects.css'

const loadDialog = () => import('./ProjectDialog')
const ProjectDialog = lazy(loadDialog)
const ProjectArt = memo(ProjectPreview)
const number = (n: number) => String(n).padStart(2, '0')
const mobileFolder = '(max-width: 759px), (pointer: coarse)'

export default function Projects({ muted }: { muted: boolean }) {
  const { projects: catalog, folder, projectTitle, title } = useCopy()
  const [filter, setFilter] = useState('All')
  const [requested, setRequested] = useState(filter)
  const [phase, setPhase] = useState<FilterPhase>('idle')
  const [pageSize, setPageSize] = useState(() => (matchMedia(mobileFolder).matches ? 6 : 10))
  const [turn, setTurn] = useState<PageTurn | null>(null)
  const restoreFanFocus = useRef(false)
  const switching = phase !== 'idle' || turn !== null
  const categories = ['All', ...new Set(catalog.map((project) => project.category))]
  const projects = catalog.filter((project) => filter === 'All' || project.category === filter)
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [detail, setDetail] = useState<number | null>(null)
  const [folderState, setFolderState] = useState<FolderState>('closed')
  const expanded = folderState === 'expanded'
  const returning = folderState === 'returning'
  const [previewing, setPreviewing] = useState(false)
  const open = detail !== null
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const swiped = useRef(false)
  const hoveredItem = useRef<Element | null>(null)
  const trigger = useRef<HTMLElement | null>(null)
  const { sound, playFolder, audioHint } = useFolderSound(muted)
  const count = projects.length
  const page = Math.floor(index / pageSize)
  const pages = Math.ceil(count / pageSize)
  const pageStart = page * pageSize
  const pageCount = Math.min(pageSize, count - pageStart)
  const paginate = expanded && pages > 1
  const current = projects[index]
  const section = useRef<HTMLElement>(null)
  // The sheets are absolutely positioned, so the runway stays measurable without them.
  const nearby = useInView(section, { once: true, margin: '620px 0px' })
  const loadArt = nearby || matchMedia('(pointer: coarse)').matches
  const { fan, ready } = useFolderIntro(section, loadArt, index, filter, !!reduce, sound)
  const folderVisible = useInView(fan)
  useEffect(() => {
    if (ready && folderVisible) void loadDialog().catch(() => {})
  }, [ready, folderVisible])
  useEffect(() => {
    if (turn || !restoreFanFocus.current) return
    restoreFanFocus.current = false
    if (expanded && ready && document.activeElement === document.body) {
      fan.current?.querySelector<HTMLButtonElement>('.work-cover')?.focus({ preventScroll: true })
    }
  }, [turn, expanded, ready, fan])
  useEffect(() => {
    const media = matchMedia(mobileFolder)
    function resize() {
      setTurn(null)
      setPageSize(media.matches ? 6 : 10)
    }
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])
  useEffect(() => {
    if (!ready || reduce) setTurn(null)
  }, [ready, reduce])
  const beforeFolder = useRef<number | null>(null)
  const folderScroll = useRef<gsap.core.Tween | null>(null)
  useEffect(() => {
    const cancel = () => {
      folderScroll.current?.kill()
    }
    window.addEventListener('touchstart', cancel, { passive: true })
    window.addEventListener('wheel', cancel, { passive: true })
    return () => {
      cancel()
      window.removeEventListener('touchstart', cancel)
      window.removeEventListener('wheel', cancel)
    }
  }, [])
  const previousFilter = useRef(filter)
  useEffect(() => {
    if (switching || filter !== requested || previousFilter.current === filter) return
    previousFilter.current = filter
    if (!ready || !matchMedia(mobileFolder).matches) return
    const cover = fan.current?.querySelector<HTMLButtonElement>('.work-cover')
    if (cover && cover.getBoundingClientRect().bottom > window.innerHeight) {
      fan.current?.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: reduce ? 'instant' : 'smooth',
      })
    }
  }, [filter, requested, switching, ready, reduce, fan])
  useEffect(() => {
    if (location.hash === '#projects') section.current?.scrollIntoView({ behavior: 'instant' })
    if (location.hash === '#project-folder')
      section.current?.scrollIntoView({ block: 'end', behavior: 'instant' })
  }, [section])
  useEffect(() => {
    if (!ready) setFolderState('closed')
    // Scrolling back through the intro should never pull the user down again.
    if (!ready || folderState === 'closed') beforeFolder.current = null
  }, [ready, folderState])
  useEffect(() => {
    if (!expanded) setPreviewing(false)
  }, [expanded])
  useFolderOrbit({ fan, expanded, switching, open, previewing, reduce: !!reduce, folderVisible, pageCount })
  const playing =
    folderVisible && ready && folderState === 'closed' && !switching && !reduce && !open && count > 1

  // Keep the old set mounted until its last card clears the flap.
  // Further clicks during the descent only change the destination.
  useEffect(() => {
    if (reduce || !ready) {
      if (requested !== filter) {
        setFilter(requested)
        setIndex(0)
      }
      setPhase('idle')
    } else if (requested !== filter && phase === 'idle') {
      setPhase('lower')
    }
  }, [requested, filter, phase, ready, reduce])

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count)
    }, 6000)
    return () => clearInterval(id)
  }, [playing, count, index, filter])

  function scrollFolderTo(target: number) {
    const position = { top: window.scrollY }
    folderScroll.current?.kill()
    window.scrollTo({ top: reduce ? target : position.top, behavior: 'instant' })
    if (reduce || position.top === target) return
    folderScroll.current = gsap.to(position, {
      top: target,
      duration: 0.5,
      ease: 'sine.inOut',
      onUpdate: () => window.scrollTo({ top: position.top, behavior: 'instant' }),
    })
  }

  function restoreFolderScroll() {
    if (beforeFolder.current !== null && matchMedia(mobileFolder).matches) {
      scrollFolderTo(beforeFolder.current)
    }
  }

  function changeFilter(category: string) {
    if (category === requested) return
    if (!switching) sound('turn')
    if (expanded) restoreFolderScroll()
    setTurn(null)
    setFolderState('closed')
    setRequested(category)
  }

  function toggleFolder() {
    setTurn(null)
    if (expanded) {
      restoreFolderScroll()
    } else if (fan.current && matchMedia(mobileFolder).matches) {
      // Preserve the original position if the return animation is interrupted.
      beforeFolder.current ??= window.scrollY
      // Include the cards' overhang, not just the visible folder cover.
      const box = fan.current.getBoundingClientRect()
      const margin = parseFloat(getComputedStyle(fan.current).scrollMarginTop)
      const shift = Math.max(0, box.bottom + margin - window.innerHeight) || Math.min(0, box.top - margin)
      scrollFolderTo(window.scrollY + shift)
    }
    setFolderState(expanded ? (reduce ? 'closed' : 'returning') : 'expanded')
    if (reduce) sound(expanded ? 'close' : 'open')
    else
      playFolder(!expanded, pageCount, cardTiming.stagger, expanded ? cardTiming.return : cardTiming.release)
  }

  function select(next: number) {
    if (switching || next === index) return
    sound('turn')
    setIndex(next)
  }

  function preview(project: number) {
    if (!expanded || switching || open) return
    setPreviewing(true)
    // Keep the last preview selected so View Project opens the same card.
    setIndex(project)
  }

  function step(delta: number) {
    if (switching) return
    if (paginate) {
      const target = ((page + delta + pages) % pages) * pageSize
      if (reduce) return select(target)
      setPreviewing(false)
      setTurn({ target, stage: 'collect' })
      playFolder(false, pageCount, cardTiming.stagger, cardTiming.return)
      return
    }
    select((index + delta + count) % count)
  }

  function view(button: HTMLElement, project = index) {
    trigger.current = button
    setDetail(project)
    sound('open')
  }

  const tags = (
    <ul className="work-tags">
      {current.tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  )
  return (
    <section
      ref={section}
      className="project-scene"
      data-orbit={!loadArt && !reduce ? '' : undefined}
      id="projects"
      tabIndex={-1}
      aria-labelledby="projects-title"
      onKeyDown={(e) => {
        if (expanded && !open && e.key === 'Escape') {
          toggleFolder()
          fan.current?.querySelector<HTMLButtonElement>('.work-cover')?.focus({ preventScroll: true })
          return
        }
        if (!ready || open || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return
        e.preventDefault()
        // Making the fan inert during a page turn drops keyboard focus.
        restoreFanFocus.current = paginate && !reduce && !!fan.current?.contains(document.activeElement)
        step(e.key === 'ArrowLeft' ? -1 : 1)
      }}
    >
      <span id="project-folder" aria-hidden="true" />
      <div className="project-pin">
        <div className="project-sky" aria-hidden="true">
          <div className="project-aurora" />
          <div className="hero-dust" />
          <svg className="hero-waves project-waves" viewBox="0 0 1440 600" preserveAspectRatio="none">
            {Array.from({ length: 19 }, (_, i) => (
              <path
                key={i}
                pathLength="100"
                className={i === 3 || i === 15 ? 'wave-light' : undefined}
                d={`M -40 ${110 + i * 13} C 355 ${560 - i * 9} 518 ${115 + i * 22} 905 ${323 + i * 5} S 1290 ${300 - i * 12} 1490 ${25 + i * 13}`}
              />
            ))}
          </svg>
        </div>
        <small ref={audioHint} hidden={ready || muted} className="audio-hint">
          <span>{folder.enableSound}</span>
          <span>{folder.touchSound}</span>
        </small>
        <div className="projects">
          <div className="project-glow" aria-hidden="true" />
          <div className="work-copy" inert={!ready}>
            <div className="mode">03 &nbsp; // &nbsp; {title}</div>
            <h2 id="projects-title">
              {projectTitle}
              <span>.</span>
            </h2>
            <div className="work-filters" role="group" aria-label={folder.filter}>
              {categories.map((category) => (
                <button
                  key={category}
                  aria-pressed={requested === category}
                  onClick={() => changeFilter(category)}
                >
                  {category === 'All' ? folder.all : category}
                </button>
              ))}
            </div>
            <div className="work-details" aria-live={reduce ? 'polite' : 'off'}>
              {/* Finish the exit before mounting the latest hovered project. */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.name}
                  initial={{ opacity: 0, y: reduce ? 0 : 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    y: reduce ? 0 : -3,
                    transition: { duration: reduce ? 0 : 0.11, ease: 'easeIn' },
                  }}
                  transition={{ duration: reduce ? 0 : 0.24, ease: [0.22, 0.8, 0.25, 1] }}
                >
                  <small>
                    {number(index + 1)} / {number(count)} &nbsp; · &nbsp; {current.type}
                  </small>
                  <h3>{current.name}</h3>
                  <p>{current.description}</p>
                  {tags}
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="actions">
              <button className="primary" disabled={switching} onClick={(e) => view(e.currentTarget)}>
                {folder.view}
                <ArrowUpRight />
              </button>
            </div>
          </div>
          <div className="work-carousel">
            <motion.div
              className="work-fan"
              data-expanded={expanded}
              data-returning={returning}
              ref={fan}
              inert={!ready || switching}
              aria-busy={switching}
              onPointerDown={() => {
                swiped.current = false
              }}
              onPointerLeave={() => {
                hoveredItem.current = null
              }}
              onPointerMove={(event) => {
                // Movement from the slideshow itself should stay silent.
                if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
                const card = event.target.closest('.work-sheet:enabled')
                if (card === hoveredItem.current) return
                hoveredItem.current = card
                if (card && !event.buttons && !open && matchMedia('(hover:hover)').matches) {
                  sound('hoverCard')
                }
              }}
              onPan={(_, info) => {
                if (Math.abs(info.offset.x) > 28) swiped.current = true
              }}
              onPanEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 28 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) {
                  swiped.current = true
                  step(info.offset.x < 0 ? 1 : -1)
                }
              }}
              onClickCapture={(e) => {
                if (e.detail && swiped.current) e.stopPropagation()
              }}
            >
              <div className="orbit-caption" aria-hidden="true">
                <strong>
                  {projectTitle}
                  <span>.</span>
                </strong>
                <small>{folder.scroll} ↓</small>
              </div>
              <div className="work-back" />
              {loadArt &&
                !reduce &&
                Array.from({ length: Math.min(10, catalog.length * 2) }, (_, i) => {
                  const n = (index + i) % count
                  const project = projects[n]
                  return (
                    <div key={i} className="work-sheet ribbon-copy" aria-hidden="true">
                      <span>
                        <b>{project.name}</b>
                        <small>{number(n + 1)}</small>
                      </span>
                      <ProjectArt preview={project.preview} thumbnail />
                    </div>
                  )
                })}
              {loadArt &&
                projects.map((project, i) => {
                  const position = (i - index + count) % count
                  const slot = i - pageStart
                  const { inPage, hidden, side, motionProps } = getCardMotion({
                    cardIndex: i,
                    position,
                    count,
                    slot,
                    pageCount,
                    folderState,
                    phase,
                    turn,
                    reduce: !!reduce,
                  })
                  return (
                    <motion.button
                      key={filter + project.name}
                      className="work-sheet"
                      disabled={hidden}
                      aria-hidden={hidden}
                      ref={(node) => {
                        cards.current[i] = node
                      }}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch') preview(i)
                      }}
                      onPointerLeave={(e) => setPreviewing(e.currentTarget.matches(':focus-visible'))}
                      onFocus={(e) => {
                        if (e.currentTarget.matches(':focus-visible')) preview(i)
                      }}
                      onBlur={(e) => setPreviewing(expanded && e.currentTarget.matches(':hover'))}
                      aria-label={folder.view + ' · ' + project.name}
                      style={
                        {
                          '--orbit-span': pageCount > 7 ? 1 : 0.93,
                          '--slot': (360 * slot) / pageCount - 90 + 'deg',
                          zIndex: detail === i ? 4 : hidden ? 1 : side ? 2 : 3,
                        } as CSSProperties
                      }
                      {...motionProps}
                      onAnimationComplete={(animation) => {
                        // Slot zero is the last to retract. Only then switch the active set.
                        if (turn && animation === turn.stage && inPage) {
                          if (turn.stage === 'collect' && slot === 0) {
                            setIndex(turn.target)
                            setTurn({ target: turn.target, stage: 'release' })
                            playFolder(
                              true,
                              Math.min(pageSize, count - turn.target),
                              cardTiming.stagger,
                              cardTiming.release,
                            )
                          } else if (turn.stage === 'release' && slot === pageCount - 1) {
                            setTurn(null)
                          }
                          return
                        }
                        if (returning && slot === 0 && animation === 'returning') setFolderState('closed')
                        if (position !== 0 || animation !== phase) return
                        if (phase === 'lower') {
                          setFilter(requested)
                          setIndex(0)
                          setPhase('raise')
                        } else if (phase === 'raise') setPhase('idle')
                      }}
                      onClick={(e) => view(e.currentTarget, i)}
                    >
                      <span>
                        <b>{project.name}</b>
                        <small>{number(i + 1)}</small>
                      </span>
                      <ProjectArt preview={project.preview} thumbnail />
                    </motion.button>
                  )
                })}
              <button
                className="work-cover"
                aria-label={expanded ? folder.collapse : folder.expand}
                aria-expanded={expanded}
                onClick={toggleFolder}
              >
                <span className="work-flap">
                  <span>
                    <small>{title}</small>
                    <strong>{current.name}</strong>
                  </span>
                  {expanded ? <X /> : <ArrowUpRight />}
                </span>
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      {detail !== null && (
        <Suspense fallback={null}>
          <ProjectDialog
            floating={expanded}
            index={catalog.indexOf(projects[detail])}
            card={cards.current[detail]!}
            onDismiss={() => sound('close')}
            onFinish={() => setDetail(null)}
            returnFocus={() => trigger.current?.focus({ preventScroll: true })}
          />
        </Suspense>
      )}
    </section>
  )
}
