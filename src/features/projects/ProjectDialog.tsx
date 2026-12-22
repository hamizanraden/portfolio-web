import * as Dialog from '@radix-ui/react-dialog'
import { ArrowUpRight, FolderOpen, X } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, useState } from 'react'
import { useCopy } from '../../content/data'
import ProjectArt, { isMobilePreview, MobileGallery } from './ProjectArt'

type Props = {
  floating?: boolean
  index: number
  card: HTMLButtonElement
  onDismiss: () => void
  onFinish: () => void
  returnFocus: () => void
}

export default function ProjectDialog({ index, card, floating, onDismiss, onFinish, returnFocus }: Props) {
  const { projects, projectTitle, folder, close, mockup } = useCopy()
  const project = projects[index]
  const [panel, setPanel] = useState<HTMLDivElement | null>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const sequence = useRef<Animation[]>([])
  const closing = useRef(false)
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const box = panel
    const shade = overlay.current
    if (reduce || !box || !shade || !card) return

    if (floating) {
      const from = card.getBoundingClientRect()
      const to = box.getBoundingClientRect()
      const dx = from.left + from.width / 2 - to.left - to.width / 2
      const scale = from.width / to.width
      const crop = Math.max(0, to.height - from.height / scale)
      const timing = { duration: 430, easing: 'cubic-bezier(.22,.8,.22,1)', fill: 'both' as const }
      const animations = [
        box.animate(
          [
            {
              transform: `translate(${dx}px,${from.top - to.top}px) scale(${scale})`,
              clipPath: `inset(0 0 ${crop}px 0 round 20px)`,
            },
            { transform: 'none', clipPath: 'inset(0 0 0 0 round 20px)' },
          ],
          timing,
        ),
        shade.animate([{ opacity: 0 }, { opacity: 1 }], timing),
      ]
      sequence.current = animations
      return () => {
        animations.forEach((animation) => animation.cancel())
        sequence.current = []
      }
    }
    const fan = card.parentElement!
    const bounds = fan.getBoundingClientRect()
    const target = box.getBoundingClientRect()
    const width = card.offsetWidth
    const height = card.offsetHeight
    const scale = width / target.width
    const source = getComputedStyle(card)
    // Straighten the real card behind the flap before handing off to the dialog.
    const x = bounds.left + card.offsetLeft + width / 2
    const y = bounds.top + card.offsetTop
    const lifted = Math.max(12, Math.min(y - height * 0.36, bounds.top + bounds.height * 0.46 - height))
    const start =
      'translate(' +
      (x - target.left - target.width / 2) +
      'px,' +
      (lifted - target.top) +
      'px) scale(' +
      scale +
      ')'
    const crop = 'inset(0 0 ' + Math.max(0, target.height - height / scale) + 'px 0 round 20px)'
    const timing = { duration: 680, fill: 'both' as const }
    const lift = 0.38
    const animations = [
      card.animate(
        [
          {
            transform: source.transform,
            translate: source.translate,
            visibility: 'visible',
            easing: 'cubic-bezier(.3,0,.35,1)',
          },
          {
            transform: 'translateY(' + (lifted - y) + 'px)',
            translate: '0px',
            visibility: 'visible',
            offset: lift,
          },
          { visibility: 'hidden', offset: lift },
          { visibility: 'hidden' },
        ],
        timing,
      ),
      box.animate(
        [
          { transform: start, clipPath: crop, opacity: 0 },
          { transform: start, clipPath: crop, opacity: 0, offset: lift },
          {
            transform: start,
            clipPath: crop,
            opacity: 1,
            offset: lift,
            easing: 'cubic-bezier(.2,.75,.25,1)',
          },
          { transform: 'none', clipPath: 'inset(0 0 0px 0 round 20px)', opacity: 1 },
        ],
        timing,
      ),
      shade.animate(
        [{ opacity: 0 }, { opacity: 0, offset: lift }, { opacity: 1, offset: 0.86 }, { opacity: 1 }],
        timing,
      ),
    ]
    sequence.current = animations
    return () => {
      animations.forEach((animation) => animation.cancel())
      sequence.current = []
    }
  }, [card, reduce, panel, floating])

  function dismiss() {
    if (closing.current) return
    closing.current = true
    onDismiss()
    const animations = sequence.current
    if (!animations.length) return onFinish()
    if (panel) panel.scrollTop = 0
    for (const animation of animations) {
      animation.playbackRate = -1.35
      animation.play()
    }
    Promise.allSettled(animations.map((animation) => animation.finished)).then(onFinish)
  }

  return (
    <Dialog.Root
      open
      onOpenChange={(value) => {
        if (!value) dismiss()
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay ref={overlay} className="project-shade" />
        <Dialog.Content
          ref={setPanel}
          className="project-panel"
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            returnFocus()
          }}
        >
          <div className="project-heading">
            <FolderOpen size={19} aria-hidden="true" />
            <span>{projectTitle}</span>
            <small> / {String(index + 1).padStart(2, '0')}</small>
            <Dialog.Close aria-label={close}>
              <X size={18} />
            </Dialog.Close>
          </div>
          <div className="project-body">
            <div className="project-preview">
              {isMobilePreview(project.preview) ? (
                <MobileGallery preview={project.preview} />
              ) : (
                <ProjectArt preview={project.preview} />
              )}
            </div>
            <div className="project-info">
              <small>
                {project.type}
                {!project.repo && ' · ' + project.category}
              </small>
              <Dialog.Title>
                {project.name}
                {!project.name.endsWith('.') && <span aria-hidden="true">.</span>}
              </Dialog.Title>
              <Dialog.Description>{project.description}</Dialog.Description>
              <h3>{project.repo ? folder.stack : mockup.tags}</h3>
              <ul className="work-tags">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              {project.repo && (
                <a
                  className="project-source"
                  href={`https://github.com/hamizanraden/${project.repo}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {folder.source} <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
