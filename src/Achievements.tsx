import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion, useInView } from 'motion/react'
import { useReducedMotion } from './useReducedMotion'
import { translations, useCopy } from './data'
import { Dialog } from './ui/Dialog'
import './achievements.css'

const categories = {
  all: ['All', 'Semua'],
  achievement: ['Achievements', 'Prestasi'],
  professional: ['Professional', 'Profesional'],
  committee: ['Committee', 'Kepanitiaan'],
  training: ['Training', 'Pelatihan'],
}
type Filter = keyof typeof categories
type Localized = readonly [string, string]

function credential<const T extends string>(id: T, category: Exclude<Filter, 'all'>,
  title: Localized, date: Localized, role: Localized) {
  return {
    id, category, title, date, role,
    thumb: `./certificates/thumbs/${id}.webp`,
    image: `./certificates/${id}.webp`,
  } as const
}

function committee<const T extends string>(id: T, title: string, date: Localized,
  role: Localized = ['Event Supervisor', 'Pengawas']) {
  return credential(id, 'committee', [title, title], date, role)
}

const records = [
  credential('best', 'achievement',
    ['Best Commission Staff · Mid-Term', 'Staf Komisi Terbaik · Setengah Periode'],
    ['11 August 2026', '11 Agustus 2026'], ['HIMARPL', 'HIMARPL']),
  credential('pbo', 'achievement',
    ['Best Object-Oriented Programming Team · Class A', 'Kelompok PBO Terbaik · Kelas A'],
    ['2026', '2026'], ['Team Karibiru · 7th RPL Anniversary', 'Kelompok Karibiru · Dies Natalis RPL ke-7']),
  credential('gemini', 'professional',
    ['Gemini Certified Student · University', 'Siswa Tersertifikasi Gemini · Universitas'],
    ['Valid 14 October 2026 – 14 October 2029', 'Berlaku 14 Oktober 2026 – 14 Oktober 2029'],
    ['Google for Education', 'Google for Education']),
  credential('ux', 'training',
    ['UI/UX 101: Learn by Designing in Figma', 'UI/UX 101: Learn by Designing in Figma'],
    ['24 May 2025', '24 Mei 2025'], ['HIMARPL Workshop Participant', 'Partisipan Workshop HIMARPL']),
  committee('mabim-2026', 'MABIM RPL 2026', ['24 October 2026', '24 Oktober 2026']),
  committee('odwh', 'One Day with HIMARPL 2026', ['19 August 2026', '19 Agustus 2026']),
  committee('lpj', 'LPJ Setengah Periode HIMARPL 2026', ['11 August 2026', '11 Agustus 2026'],
    ['Publication & Documentation Staff', 'Staf Divisi Publikasi Dokumentasi']),
  committee('podcast', 'Podcast Teras 2026', ['20 June 2026', '20 Juni 2026']),
  committee('technova', 'Technova 2026', ['30 May 2026', '30 Mei 2026']),
  committee('workshop', 'Workshop RPL 2026', ['23 May 2026', '23 Mei 2026']),
  committee('makrab', 'MAKRAB RPL 2026', ['11–12 April 2026', '11–12 April 2026']),
  committee('starvion', 'STARVION 2026', ['2026', '2026']),
  committee('funmatch', 'Funmatch HIMARPL 2025', ['10–16 November 2025', '10–16 November 2025'],
    ['Public Relations Staff', 'Staff Divisi Hubungan Masyarakat']),
  committee('mabim-2025', 'MABIM RPL 2025', ['2 September 2025', '2 September 2025'],
    ['Logistics Division Member', 'Anggota Divisi Logistik']),
] as const
type Entry = typeof records[number]

function useLabels() {
  const copy = useCopy()
  const lang = copy === translations.id ? 1 : 0
  return { lang, title: lang ? 'Prestasi & Sertifikasi' : 'Achievements & Certifications' }
}

type Origin = {
  button: HTMLButtonElement
  rect: DOMRect
}

// Map the dialog's certificate onto the clicked preview, revealing the details as it expands.
function flightFrames(panel: HTMLElement, rect: DOMRect, fromGallery: boolean) {
  const box = panel.getBoundingClientRect()
  const paper = fromGallery ? panel.querySelector('.award-paper')!.getBoundingClientRect() : box
  const sx = rect.width / paper.width
  const sy = rect.height / paper.height
  const x = rect.left - box.left - (paper.left - box.left) * sx
  const y = rect.top - box.top - (paper.top - box.top) * sy
  const inset = [paper.top-box.top, box.right-paper.right, box.bottom-paper.bottom, paper.left-box.left]
  return [
    { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + sx + ',' + sy + ')',
      clipPath: 'inset(' + inset.map(n => n + 'px').join(' ') + ' round 12px)', opacity:fromGallery ? 1 : 0 },
    { transform:'translate(0,0) scale(1)', clipPath:'inset(0px round 20px)', opacity:1 },
  ]
}

export function AwardDialog({ id, onClose, origin }: { id: Entry['id'], onClose: () => void, origin?: Origin }) {
  const entry = records.find(item => item.id === id)!
  const { lang } = useLabels()
  const reduce = useReducedMotion()
  const overlay = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement | null>(null)
  const closing = useRef(false)
  const opening = useRef<Animation | null>(null)
  const fromGallery = !!origin?.button.classList.contains('award-tile')
  const mount = useCallback((detail: HTMLDivElement | null) => {
    const element = detail?.closest<HTMLElement>('.dialog-panel')
    if (!origin || reduce || !element) return
    panel.current = element
    const frames = flightFrames(element, origin.rect, fromGallery)
    opening.current = element.animate(frames, { duration:480, easing:'cubic-bezier(.22,.85,.25,1)' })
    overlay.current?.animate([{opacity:0},{opacity:1}], {duration:320})
  }, [origin, reduce, fromGallery])

  function dismiss() {
    if (closing.current) return
    const element = panel.current
    if (!element || !origin?.button.isConnected || reduce) return onClose()
    closing.current = true
    const anim = opening.current
    if (anim?.playState === 'running') {
      anim.reverse()
      anim.onfinish = onClose
    } else {
      const target = origin.button.getBoundingClientRect()
      const frames = flightFrames(element, target, fromGallery)
      const exit = element.animate(frames.reverse(), {
        duration:380, easing:'cubic-bezier(.42,0,.22,1)', fill:'forwards',
      })
      exit.onfinish = onClose
    }
    overlay.current?.animate([{opacity:1},{opacity:0}], {duration:340, fill:'forwards'})
  }

  return <Dialog title={entry.title[lang]} onClose={dismiss} overlayRef={overlay}>
    <div ref={mount} className="award-detail" data-flight={origin ? '' : undefined}>
      <a className="award-full" href={entry.image} target="_blank" rel="noopener noreferrer">
        <img className="award-paper" src={entry.image} alt={entry.title[lang]}
          style={{ aspectRatio: entry.id === 'gemini' ? '22 / 17' : undefined, backgroundImage: `url(${entry.thumb})` }} />
        <span>{lang ? 'Buka ukuran penuh' : 'View full size'} <ArrowUpRight size={16} aria-hidden="true" /></span>
      </a>
      <p>{entry.role[lang]} · {entry.date[lang]}</p>
    </div>
  </Dialog>
}

type Show = (entry: Entry, button: HTMLButtonElement) => void

function Gallery({ filter, entries, show, paused, leaving, onRetreat }: {
  filter: Filter, entries: Entry[], show: Show, paused: boolean, leaving: boolean, onRetreat: () => void
}) {
  const { lang } = useLabels()
  const stage = useRef<HTMLDivElement>(null)
  const visible = useInView(stage)
  const nearby = useInView(stage, { once:true, margin:'1800px 0px' })
  const entered = useInView(stage, { once:true, amount:.1 })
  const reduce = useReducedMotion()
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 759px)').matches)
  useEffect(() => {
    const media = matchMedia('(max-width: 759px)')
    const update = () => setCompact(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  const columns = compact ? 2 : 4
  const limit = columns * (compact ? 3 : 4)
  const tiles = entries.slice(0, limit)
  const front = Math.min(columns, tiles.length)
  if (front >= 3 && tiles[0]?.id === 'best') {
    const [featured] = tiles.splice(0, 1)
    tiles.splice(1, 0, featured)
  }
  const active = visible && !paused && !reduce
  const parallax = active && !compact && !leaving
  return <div ref={stage} className="award-stage" data-active={active} data-entered={entered || reduce}
    onPointerMove={parallax ? e => {
      if (e.pointerType !== 'mouse') return
      const box = e.currentTarget.getBoundingClientRect()
      e.currentTarget.style.setProperty('--ax', ((e.clientX-box.left)/box.width-.5)*22 + 'px')
      e.currentTarget.style.setProperty('--ay', ((e.clientY-box.top)/box.height-.5)*12 + 'px')
    } : undefined}
    onPointerLeave={e => {
      e.currentTarget.style.removeProperty('--ax')
      e.currentTarget.style.removeProperty('--ay')
    }}>
    <motion.div key={filter} className="award-layer" inert={leaving} initial={false}
      animate={leaving ? 'retreat' : 'rest'}
      variants={{
        retreat: { scale:.56, y:'-16%', opacity:0 },
        rest: { scale:1, y:'0%', opacity:1 },
      }}
      transition={{ duration:reduce ? 0 : .32, ease:[.4,0,.55,1] }}
      onAnimationComplete={phase => { if (phase === 'retreat') onRetreat() }}>
      {(nearby || entered || reduce) && tiles.map((entry, i) => {
        const row = i < front ? 0 : 1 + Math.floor((i-front)/columns)
        const start = row ? front + (row-1)*columns : 0
        const count = row ? Math.min(columns, tiles.length-start) : front
        const column = i - start - (count-1)/2
        const x = column * (compact ? [132,100,76][row] : [128,94,63,42][row])
        const y = (compact ? [0,-101,-177][row] : [0,-99,-168,-213][row]) - (tiles.length === front ? 58 : 0)
        const scale = compact ? [1,.76,.54][row] : [1,.74,.49,.32][row]
        const name = entry.title[lang] + ' · ' + entry.role[lang]
        return <div key={entry.id} className="award-position" data-row={row}
          style={{
            '--preview-scale': 1.38 / scale, '--preview-y': (-y * .32 / scale) + '%',
            '--from': 'translate(' + x*.55 + '%,' + (y*.55-108) + '%) scale(' + scale*.55 + ')',
            transform: 'translate(' + x + '%,' + y + '%) scale(' + scale + ')',
            animationDelay: ((i-start)*.018 + row*.028) + 's',
          } as CSSProperties}>
          <div className="award-plane">
            <div className="award-float" style={{animationDelay: -i*.69+'s', animationDuration:3.8+i%4*.5+'s'}}>
              <button className="award-tile" aria-label={name}
                aria-haspopup="dialog"
                onClick={e => show(entry,e.currentTarget)}>
                <img className="award-paper" src={entry.thumb} loading="lazy" decoding="async" alt="" />
              </button>
            </div>
          </div>
        </div>
      })}
    </motion.div>
  </div>
}

export default function Achievements() {
  const { lang, title } = useLabels()
  const { rail } = useCopy()
  const [{ selected, displayed }, setFilters] = useState<{ selected: Filter, displayed: Filter }>({
    selected:'all', displayed:'all',
  })
  const [detail, setDetail] = useState<{ id: Entry['id'], origin: Origin } | null>(null)
  const reduce = useReducedMotion()
  const leaving = selected !== displayed
  const entries = records.filter(entry => displayed === 'all' || entry.category === displayed)
  // Commit only the last choice, even if several filters were clicked during the retreat.
  function finishRetreat() {
    setFilters(current => ({ ...current, displayed:current.selected }))
  }
  const show: Show = (entry, button) => {
    const rect = (button.querySelector('.award-paper') ?? button).getBoundingClientRect()
    button.setAttribute('data-award-origin', '')
    setDetail({id:entry.id, origin:{button,rect}})
  }
  useEffect(() => {
    if (location.hash === '#achievements') document.getElementById('achievements')?.scrollIntoView({ behavior:'instant' })
  }, [])
  return <section id="achievements" tabIndex={-1} aria-labelledby="award-title">
    <div className="award-inner">
      <div className="mode">05 &nbsp; // &nbsp; {rail.awards}</div>
      <h2 id="award-title">{title}<span>.</span></h2>
      <p className="award-intro">{lang ? 'Penghargaan, pengalaman kepanitiaan, dan pelatihan selama kuliah.' : 'Recognition, campus events, and training from my university years.'}</p>
      <Gallery filter={displayed} entries={entries} show={show} paused={!!detail}
        leaving={leaving} onRetreat={finishRetreat}/>
      <div className="award-filters" role="group" aria-label={lang ? 'Filter sertifikat' : 'Filter certificates'}>
        {(Object.keys(categories) as Filter[]).map(key =>
          <button key={key} aria-pressed={selected === key} onClick={() => setFilters(current => ({
            selected:key, displayed:reduce ? key : current.displayed,
          }))}>{categories[key][lang]}</button>)}
      </div>
      <span className="sr-only" role="status">{entries.length} {lang ? 'hasil' : 'results'}</span>
      <motion.ul key={displayed + '-list'} className="award-list" inert={leaving} initial={false}
        animate={{ opacity:leaving ? 0 : 1, y:leaving ? -10 : 0, scale:leaving ? .97 : 1 }}
        transition={{ duration:reduce ? 0 : .28 }}>
        {entries.map((entry,i) => {
          return <li key={entry.id}>
            <button aria-haspopup="dialog" onClick={e=>show(entry,e.currentTarget)} style={{animationDelay:i*.04+'s'}}>
              <img className="award-thumb" src={entry.thumb} loading="lazy" decoding="async" alt="" />
              <small>{categories[entry.category][lang]}</small>
              <ArrowUpRight aria-hidden="true"/>
              <strong>{entry.title[lang]}</strong>
              <span className="award-meta">{entry.role[lang]}</span>
            </button>
          </li>
        })}
      </motion.ul>
    </div>
    {detail && <AwardDialog id={detail.id} origin={detail.origin} onClose={() => {
      detail.origin.button.removeAttribute('data-award-origin')
      setDetail(null)
      requestAnimationFrame(() => detail.origin.button.focus({ preventScroll:true }))
    }}/>}
  </section>
}
