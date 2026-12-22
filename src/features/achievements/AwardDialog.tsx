import { useCallback, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useReducedMotion } from '../../shared/useReducedMotion'
import { Dialog } from '../../ui/Dialog'
import { records, type Entry } from '../../content/certificates'
import { useAwardLabels } from './useAwardLabels'
export type Origin = {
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
  const inset = [
    paper.top - box.top,
    box.right - paper.right,
    box.bottom - paper.bottom,
    paper.left - box.left,
  ]
  return [
    {
      transform: 'translate(' + x + 'px,' + y + 'px) scale(' + sx + ',' + sy + ')',
      clipPath: 'inset(' + inset.map((n) => n + 'px').join(' ') + ' round 12px)',
      opacity: fromGallery ? 1 : 0,
    },
    { transform: 'translate(0,0) scale(1)', clipPath: 'inset(0px round 20px)', opacity: 1 },
  ]
}

export function AwardDialog({
  id,
  onClose,
  origin,
}: {
  id: Entry['id']
  onClose: () => void
  origin?: Origin
}) {
  const entry = records.find((item) => item.id === id)!
  const { lang } = useAwardLabels()
  const reduce = useReducedMotion()
  const overlay = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement | null>(null)
  const closing = useRef(false)
  const opening = useRef<Animation | null>(null)
  const fromGallery = !!origin?.button.classList.contains('award-tile')
  const mount = useCallback(
    (detail: HTMLDivElement | null) => {
      const element = detail?.closest<HTMLElement>('.dialog-panel')
      if (!origin || reduce || !element) return
      panel.current = element
      const frames = flightFrames(element, origin.rect, fromGallery)
      opening.current = element.animate(frames, { duration: 480, easing: 'cubic-bezier(.22,.85,.25,1)' })
      overlay.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320 })
    },
    [origin, reduce, fromGallery],
  )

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
        duration: 380,
        easing: 'cubic-bezier(.42,0,.22,1)',
        fill: 'forwards',
      })
      exit.onfinish = onClose
    }
    overlay.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 340, fill: 'forwards' })
  }

  return (
    <Dialog title={entry.title[lang]} onClose={dismiss} overlayRef={overlay}>
      <div ref={mount} className="award-detail" data-flight={origin ? '' : undefined}>
        <a className="award-full" href={entry.image} target="_blank" rel="noopener noreferrer">
          <img
            className="award-paper"
            src={entry.image}
            alt={entry.title[lang]}
            style={{
              aspectRatio: entry.id === 'gemini' ? '22 / 17' : undefined,
              backgroundImage: `url(${entry.thumb})`,
            }}
          />
          <span>
            {lang ? 'Buka ukuran penuh' : 'View full size'} <ArrowUpRight size={16} aria-hidden="true" />
          </span>
        </a>
        <p>
          {entry.role[lang]} · {entry.date[lang]}
        </p>
      </div>
    </Dialog>
  )
}
