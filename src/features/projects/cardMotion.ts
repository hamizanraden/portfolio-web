import type { Transition } from 'motion/react'

export const cardTiming = { stagger: 0.026, release: 0.72, return: 0.62 }

const tucked = { x: '0%', y: '82%', rotate: 0, scale: 0.71, opacity: 0, '--folder-radius': 0 }
const stored = { ...tucked, y: '7%', scale: 0.29 }

export type FilterPhase = 'idle' | 'lower' | 'raise'
export type PageTurn = { target: number; stage: 'collect' | 'release' }
export type FolderState = 'closed' | 'expanded' | 'returning'

type CardOptions = {
  cardIndex: number
  position: number
  count: number
  slot: number
  pageCount: number
  folderState: FolderState
  phase: FilterPhase
  turn: PageTurn | null
  reduce: boolean
}

function getPose(expanded: boolean, hidden: boolean, side: number, cardIndex: number, pageCount: number) {
  if (hidden) return expanded ? stored : tucked
  if (expanded) {
    return {
      x: '0%',
      y: '5%',
      rotate: cardIndex % 2 ? 2 : -2,
      scale: pageCount > 7 ? 0.38 : 0.455,
      opacity: 1,
      '--folder-radius': 1,
    }
  }
  return {
    x: side * 36 + '%',
    y: side ? '21%' : '0%',
    rotate: side * 17,
    scale: side ? 0.91 : 1,
    opacity: 1,
    '--folder-radius': 0,
  }
}

function getTransition(options: CardOptions, side: number, inPage: boolean): Transition {
  const { reduce, phase, folderState, turn, pageCount, slot } = options
  if (reduce) return { duration: 0 }

  const delay = side < 0 ? 0 : side > 0 ? 0.045 : 0.09
  if (phase === 'lower') {
    return {
      duration: 0.34,
      delay,
      ease: [0.48, 0, 0.32, 1],
      opacity: { delay: delay + 0.23, duration: 0.11 },
    }
  }
  if (phase === 'raise') {
    return { duration: 0.46, delay, ease: [0.2, 0.85, 0.28, 1.06], opacity: { delay, duration: 0.12 } }
  }
  if (folderState === 'expanded' && !inPage) return { duration: 0.25 }

  // Release clockwise and retrace the same slots when collecting cards.
  const collecting = folderState === 'returning' || turn?.stage === 'collect'
  const order = collecting ? pageCount - 1 - slot : slot
  const stagger = inPage ? order * cardTiming.stagger : 0
  if (collecting) {
    return {
      duration: cardTiming.return,
      delay: stagger,
      ease: [0.36, 0.04, 0.24, 1],
      opacity: { duration: 0.16, delay: stagger + 0.36 },
    }
  }
  if (folderState === 'expanded') {
    return {
      duration: cardTiming.release,
      delay: stagger,
      ease: [0.25, 0.72, 0.25, 1],
      opacity: { duration: 0.22, delay: stagger },
    }
  }
  return { type: 'spring', stiffness: 145, damping: 20, opacity: { duration: 0.19 } }
}

export function getCardMotion(options: CardOptions) {
  const { cardIndex, position, count, slot, pageCount, folderState, phase, turn, reduce } = options
  // Position wraps around the selected card. Slot is fixed within the current page.
  const side = position === 1 ? 1 : position > 0 && position === count - 1 ? -1 : 0
  const inPage = slot >= 0 && slot < pageCount
  const expanded = folderState === 'expanded'
  const hidden = expanded ? !inPage : position !== 0 && !side
  const pose = getPose(expanded, hidden, side, cardIndex, pageCount)
  const resting = folderState === 'returning' ? 'returning' : pose
  const animate = phase !== 'idle' ? phase : turn && inPage ? turn.stage : resting

  return {
    inPage,
    hidden,
    side,
    motionProps: {
      initial: phase === 'raise' && !reduce ? tucked : (false as const),
      variants: { lower: tucked, raise: pose, returning: pose, collect: stored, release: pose },
      animate,
      transition: getTransition(options, side, inPage),
    },
  }
}
