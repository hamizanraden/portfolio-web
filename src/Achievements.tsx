import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { Medal, BadgeCheck, BrainCircuit, Palette, Terminal, ArrowUpRight, Award, CodeXml, Users, Trophy, PenTool } from 'lucide-react'
import { motion, useInView } from 'motion/react'
import { useReducedMotion } from './useReducedMotion'
import himarpl from '../assets/journey-himarpl.webp'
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

function committee<const T extends string>(id: T, title: string, date: Localized,
  role: Localized = ['Event Supervisor', 'Pengawas']) {
  return {
    id, category: 'committee', icon: Users, title: [title, title], date, role,
    thumb: `./certificates/thumbs/${id}.webp`,
    image: `./certificates/${id}.webp`,
  } as const
}

const records = [
  { id: 'best', category: 'achievement', icon: Trophy, title: ['Best Commission Staff · Mid-Term', 'Best Staff Komisi · Setengah Periode'],
    description: ['HIMARPL recognized my work as a commission staff member at the midpoint of the 2026 term.', 'Aku menerima penghargaan Best Staff Komisi dari HIMARPL pada pertengahan periode kepengurusan 2026.'] },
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
  { id: 'web', category: 'professional', icon: CodeXml, title: ['Web Development', 'Pengembangan Web'],
    description: ['Building responsive interfaces and connecting them to a REST API.', 'Membangun antarmuka responsif dan menghubungkannya dengan REST API.'] },
  { id: 'design', category: 'training', icon: PenTool, title: ['UI/UX Workshop', 'Lokakarya UI/UX'],
    description: ['From user interviews to testing an interactive mobile prototype.', 'Dari wawancara pengguna hingga pengujian prototipe aplikasi seluler.'] },
  { id: 'ai', category: 'training', icon: Award, title: ['AI Fundamentals', 'Dasar-Dasar AI'],
    description: ['Exploring data preparation and evaluating a simple classification model.', 'Mempelajari pengolahan data dan evaluasi model klasifikasi sederhana.'] },
] as const
type Entry = typeof records[number]

function useLabels() {
  const copy = useCopy()
  const lang = copy === translations.id ? 1 : 0
  return { lang, sample: lang ? 'Contoh' : 'Sample', title: lang ? 'Prestasi & Sertifikasi' : 'Achievements & Certifications' }
}

function Certificate({ entry, seal = entry.icon }: { entry: Entry, seal?: typeof Trophy | null }) {
  const { lang, sample } = useLabels()
  const Seal = seal
  if (entry.category === 'committee') {
    return <img className="award-paper" src={entry.thumb} loading="lazy" decoding="async" alt="" />
  }
  return <span className="award-paper" data-kind={entry.category} aria-hidden="true">
    <span className="award-seal">{Seal ? <Seal /> : <img src={himarpl} alt="" />}</span>
    <span className="award-type">{categories[entry.category][lang]}</span>
    <strong>{entry.title[lang]}</strong>
    <span className="award-credit">{entry.id === 'best' ? 'HIMARPL  /  2026' : 'RADEN.DEV'}</span>
    <span className="award-stamp">{sample}</span>
  </span>
}

type Origin = {
  button: HTMLButtonElement
  rect: DOMRect
  seal?: typeof Trophy | null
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
      {entry.category === 'committee' ? <>
        <a className="award-full" href={entry.image} target="_blank" rel="noopener noreferrer">
          <img className="award-paper" src={entry.image} alt={entry.title[lang]}
            style={{ backgroundImage: `url(${entry.thumb})` }} />
          <span>{lang ? 'Buka ukuran penuh' : 'View full size'} <ArrowUpRight size={16} aria-hidden="true" /></span>
        </a>
        <p>{entry.role[lang]} · {entry.date[lang]}</p>
      </> : <>
        <Certificate entry={entry} seal={origin?.seal} />
        <small>{id === 'best'
          ? (lang ? 'HIMARPL · 2026 · Gambar sertifikat contoh' : 'HIMARPL · 2026 · Sample certificate image')
          : (lang ? 'Data dan gambar contoh' : 'Sample entry and image')}</small>
        <p>{entry.description[lang]}</p>
      </>}
    </div>
  </Dialog>
}

type Show = (entry: Entry, button: HTMLButtonElement, seal?: typeof Trophy | null) => void

// Secondary emblems point to the same records as the catalog, never extra credentials.
const emblems = [
  { id:'web', icon:BadgeCheck },
  { id:'best', icon:null }, { id:'design', icon:Palette },
  { id:'ai', icon:BrainCircuit }, { id:'best', icon:Medal }, { id:'web', icon:Terminal },
] as const

function Gallery({ filter, entries, show, paused, leaving, onRetreat }: {
  filter: Filter, entries: Entry[], show: Show, paused: boolean, leaving: boolean, onRetreat: () => void
}) {
  const { lang, sample } = useLabels()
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
  const items = entries.slice(0, limit).map(entry => ({
    entry, icon:compact && entry.id === 'ai' ? Medal : entry.icon, key:entry.id,
  }))
  // Keep the featured trophy in the middle of the nearest row.
  const front = Math.min(columns, items.length)
  if (front >= 3 && items[0]?.key === 'best') {
    const [trophy] = items.splice(0, 1)
    items.splice(Math.floor((front - 1) / 2), 0, trophy)
  }
  const extras = emblems.flatMap(({id,icon},i) => {
    const entry = entries.find(item => item.id === id)
    return entry && (!compact || !icon) ? [{entry, icon, key:'extra-' + i}] : []
  })
  const tiles = [...items, ...extras].slice(0, limit)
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
      {(nearby || entered || reduce) && tiles.map(({entry, icon:Icon, key}, i) => {
        const row = i < front ? 0 : 1 + Math.floor((i-front)/columns)
        const start = row ? front + (row-1)*columns : 0
        const count = row ? Math.min(columns, tiles.length-start) : front
        const column = i - start - (count-1)/2
        const x = column * (compact ? [132,100,76][row] : [128,94,63,42][row])
        const y = (compact ? [0,-101,-177][row] : [0,-99,-168,-213][row]) - (tiles.length === front ? 58 : 0)
        const scale = compact ? [1,.76,.54][row] : [1,.74,.49,.32][row]
        const name = entry.title[lang] + ' · ' + (entry.category === 'committee' ? entry.role[lang] : entry.id === 'best' ? 'HIMARPL' : sample)
        return <div key={key} className="award-position" data-row={row}
          style={{
            '--preview-scale': 1.38 / scale, '--preview-y': (-y * .32 / scale) + '%',
            '--from': 'translate(' + x*.55 + '%,' + (y*.55-108) + '%) scale(' + scale*.55 + ')',
            transform: 'translate(' + x + '%,' + y + '%) scale(' + scale + ')',
            animationDelay: ((i-start)*.018 + row*.028) + 's',
          } as CSSProperties}>
          <div className="award-plane">
            <div className="award-float" style={{animationDelay: -i*.69+'s', animationDuration:3.8+i%4*.5+'s'}}>
              <button className="award-tile" data-mark={Icon ? entry.id : 'logo'} aria-label={name}
                aria-haspopup="dialog" tabIndex={i < items.length ? 0 : -1}
                onClick={e => show(entry,e.currentTarget,Icon)}>
                <Certificate entry={entry} seal={Icon} />
              </button>
            </div>
          </div>
        </div>
      })}
    </motion.div>
  </div>
}

export default function Achievements() {
  const { lang, title, sample } = useLabels()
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
  const show: Show = (entry, button, seal) => {
    const rect = (button.querySelector('.award-paper') ?? button).getBoundingClientRect()
    button.setAttribute('data-award-origin', '')
    setDetail({id:entry.id, origin:{button,rect,seal}})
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
          const Icon = entry.icon
          return <li key={entry.id}>
            <button aria-haspopup="dialog" onClick={e=>show(entry,e.currentTarget)} style={{animationDelay:i*.04+'s'}}>
              {entry.category === 'committee'
                ? <img className="award-thumb" src={entry.thumb} loading="lazy" decoding="async" alt="" />
                : <span className="award-glyph" data-mark={entry.id}><Icon aria-hidden="true"/></span>}
              <small>{categories[entry.category][lang]}</small>
              <ArrowUpRight aria-hidden="true"/>
              <strong>{entry.title[lang]}</strong>
              <span className="award-meta">{entry.category === 'committee' ? entry.role[lang] : entry.id === 'best' ? 'HIMARPL · 2026' : sample}</span>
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
