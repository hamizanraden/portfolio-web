import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { motion, useInView } from 'motion/react'
import { useReducedMotion } from '../../shared/useReducedMotion'
import { useAwardLabels } from './useAwardLabels'
import type { Entry, Filter } from '../../content/certificates'
export type Show = (entry: Entry, button: HTMLButtonElement) => void

export default function AwardGallery({
  filter,
  entries,
  show,
  paused,
  leaving,
  onRetreat,
}: {
  filter: Filter
  entries: Entry[]
  show: Show
  paused: boolean
  leaving: boolean
  onRetreat: () => void
}) {
  const { lang } = useAwardLabels()
  const stage = useRef<HTMLDivElement>(null)
  const visible = useInView(stage)
  const nearby = useInView(stage, { once: true, margin: '1800px 0px' })
  const entered = useInView(stage, { once: true, amount: 0.1 })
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
  return (
    <div
      ref={stage}
      className="award-stage"
      data-active={active}
      data-entered={entered || reduce}
      onPointerMove={
        parallax
          ? (e) => {
              if (e.pointerType !== 'mouse') return
              const box = e.currentTarget.getBoundingClientRect()
              e.currentTarget.style.setProperty(
                '--ax',
                ((e.clientX - box.left) / box.width - 0.5) * 22 + 'px',
              )
              e.currentTarget.style.setProperty(
                '--ay',
                ((e.clientY - box.top) / box.height - 0.5) * 12 + 'px',
              )
            }
          : undefined
      }
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty('--ax')
        e.currentTarget.style.removeProperty('--ay')
      }}
    >
      <motion.div
        key={filter}
        className="award-layer"
        inert={leaving}
        initial={false}
        animate={leaving ? 'retreat' : 'rest'}
        variants={{
          retreat: { scale: 0.56, y: '-16%', opacity: 0 },
          rest: { scale: 1, y: '0%', opacity: 1 },
        }}
        transition={{ duration: reduce ? 0 : 0.32, ease: [0.4, 0, 0.55, 1] }}
        onAnimationComplete={(phase) => {
          if (phase === 'retreat') onRetreat()
        }}
      >
        {(nearby || entered || reduce) &&
          tiles.map((entry, i) => {
            const row = i < front ? 0 : 1 + Math.floor((i - front) / columns)
            const start = row ? front + (row - 1) * columns : 0
            const count = row ? Math.min(columns, tiles.length - start) : front
            const column = i - start - (count - 1) / 2
            const x = column * (compact ? [132, 100, 76][row] : [128, 94, 63, 42][row])
            const y =
              (compact ? [0, -101, -177][row] : [0, -99, -168, -213][row]) - (tiles.length === front ? 58 : 0)
            const scale = compact ? [1, 0.76, 0.54][row] : [1, 0.74, 0.49, 0.32][row]
            const name = entry.title[lang] + ' · ' + entry.role[lang]
            return (
              <div
                key={entry.id}
                className="award-position"
                data-row={row}
                style={
                  {
                    '--preview-scale': 1.38 / scale,
                    '--preview-y': (-y * 0.32) / scale + '%',
                    '--from':
                      'translate(' + x * 0.55 + '%,' + (y * 0.55 - 108) + '%) scale(' + scale * 0.55 + ')',
                    transform: 'translate(' + x + '%,' + y + '%) scale(' + scale + ')',
                    animationDelay: (i - start) * 0.018 + row * 0.028 + 's',
                  } as CSSProperties
                }
              >
                <div className="award-plane">
                  <div
                    className="award-float"
                    style={{ animationDelay: -i * 0.69 + 's', animationDuration: 3.8 + (i % 4) * 0.5 + 's' }}
                  >
                    <button
                      className="award-tile"
                      aria-label={name}
                      aria-haspopup="dialog"
                      onClick={(e) => show(entry, e.currentTarget)}
                    >
                      <img className="award-paper" src={entry.thumb} loading="lazy" decoding="async" alt="" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
      </motion.div>
    </div>
  )
}
