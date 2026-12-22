import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useReducedMotion } from '../../shared/useReducedMotion'
import { useCopy } from '../../content/data'
import { categories, records, type Filter, type Entry } from '../../content/certificates'
import { AwardDialog, type Origin } from './AwardDialog'
import AwardGallery, { type Show } from './AwardGallery'
import { useAwardLabels } from './useAwardLabels'
import './achievements.css'

export default function Achievements() {
  const { lang, title } = useAwardLabels()
  const { rail } = useCopy()
  const [{ selected, displayed }, setFilters] = useState<{ selected: Filter; displayed: Filter }>({
    selected: 'all',
    displayed: 'all',
  })
  const [detail, setDetail] = useState<{ id: Entry['id']; origin: Origin } | null>(null)
  const reduce = useReducedMotion()
  const leaving = selected !== displayed
  const entries = records.filter((entry) => displayed === 'all' || entry.category === displayed)
  // Commit only the last choice, even if several filters were clicked during the retreat.
  function finishRetreat() {
    setFilters((current) => ({ ...current, displayed: current.selected }))
  }
  const show: Show = (entry, button) => {
    const rect = (button.querySelector('.award-paper') ?? button).getBoundingClientRect()
    button.setAttribute('data-award-origin', '')
    setDetail({ id: entry.id, origin: { button, rect } })
  }
  useEffect(() => {
    if (location.hash === '#achievements')
      document.getElementById('achievements')?.scrollIntoView({ behavior: 'instant' })
  }, [])
  return (
    <section id="achievements" tabIndex={-1} aria-labelledby="award-title">
      <div className="award-inner">
        <div className="mode">05 &nbsp; // &nbsp; {rail.awards}</div>
        <h2 id="award-title">
          {title}
          <span>.</span>
        </h2>
        <p className="award-intro">
          {lang
            ? 'Penghargaan, pengalaman kepanitiaan, dan pelatihan selama kuliah.'
            : 'Recognition, campus events, and training from my university years.'}
        </p>
        <AwardGallery
          filter={displayed}
          entries={entries}
          show={show}
          paused={!!detail}
          leaving={leaving}
          onRetreat={finishRetreat}
        />
        <div
          className="award-filters"
          role="group"
          aria-label={lang ? 'Filter sertifikat' : 'Filter certificates'}
        >
          {(Object.keys(categories) as Filter[]).map((key) => (
            <button
              key={key}
              aria-pressed={selected === key}
              onClick={() =>
                setFilters((current) => ({
                  selected: key,
                  displayed: reduce ? key : current.displayed,
                }))
              }
            >
              {categories[key][lang]}
            </button>
          ))}
        </div>
        <span className="sr-only" role="status">
          {entries.length} {lang ? 'hasil' : 'results'}
        </span>
        <motion.ul
          key={displayed + '-list'}
          className="award-list"
          inert={leaving}
          initial={false}
          animate={{ opacity: leaving ? 0 : 1, y: leaving ? -10 : 0, scale: leaving ? 0.97 : 1 }}
          transition={{ duration: reduce ? 0 : 0.28 }}
        >
          {entries.map((entry, i) => {
            return (
              <li key={entry.id}>
                <button
                  aria-haspopup="dialog"
                  onClick={(e) => show(entry, e.currentTarget)}
                  style={{ animationDelay: i * 0.04 + 's' }}
                >
                  <img className="award-thumb" src={entry.thumb} loading="lazy" decoding="async" alt="" />
                  <small>{categories[entry.category][lang]}</small>
                  <ArrowUpRight aria-hidden="true" />
                  <strong>{entry.title[lang]}</strong>
                  <span className="award-meta">{entry.role[lang]}</span>
                </button>
              </li>
            )
          })}
        </motion.ul>
      </div>
      {detail && (
        <AwardDialog
          id={detail.id}
          origin={detail.origin}
          onClose={() => {
            detail.origin.button.removeAttribute('data-award-origin')
            setDetail(null)
            requestAnimationFrame(() => detail.origin.button.focus({ preventScroll: true }))
          }}
        />
      )}
    </section>
  )
}
