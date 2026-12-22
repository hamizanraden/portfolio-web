import { useEffect, useLayoutEffect, type RefObject } from 'react'
import { gsap } from '../../app/pageTransitions'

import { cardTiming } from './cardMotion'

type OrbitOptions = {
  fan: RefObject<HTMLDivElement | null>
  expanded: boolean
  switching: boolean
  open: boolean
  previewing: boolean
  reduce: boolean
  folderVisible: boolean
  pageCount: number
}

export function useFolderOrbit({
  fan,
  expanded,
  switching,
  open,
  previewing,
  reduce,
  folderVisible,
  pageCount,
}: OrbitOptions) {
  useEffect(() => {
    if (!expanded || reduce) return
    const orbit = fan.current
      ?.getAnimations()
      .find((animation) => animation instanceof CSSAnimation && animation.animationName === 'folder-orbit')
    if (!orbit) return
    // Change speed without resetting the angle, even on rapid pointer changes.
    const slow = previewing || open
    const ramp = gsap.to(orbit, {
      playbackRate: slow ? 0 : 1,
      duration: slow ? 0.4 : 0.55,
      ease: 'sine.inOut',
    })
    return () => {
      ramp.kill()
    }
  }, [expanded, previewing, open, reduce, fan])
  useLayoutEffect(() => {
    if (
      !expanded ||
      switching ||
      open ||
      previewing ||
      reduce ||
      !folderVisible ||
      !CSS.supports('translate: 1px 1px') ||
      !matchMedia('(hover: none) and (pointer: coarse)').matches
    )
      return
    const root = fan.current!
    const orbit = root
      .getAnimations()
      .find((a) => a instanceof CSSAnimation && a.animationName === 'folder-orbit')
    if (!orbit) return
    // Once the radius settles, animate only visible sheets on the compositor.
    // Restore the CSS clock before a close, page turn, resize or dialog.
    let motions: Animation[] = []
    const stop = () => {
      if (!motions.length) return
      orbit.currentTime = motions[0].currentTime
      motions.forEach((animation) => animation.cancel())
      motions = []
      root.removeAttribute('data-coasting')
    }
    const resize = new ResizeObserver(() => {
      stop()
      const width = root.clientWidth * (pageCount > 7 ? 1 : 0.93)
      const time = Number(orbit.currentTime)
      root.setAttribute('data-coasting', '')
      motions = Array.from(root.querySelectorAll('button.work-sheet:enabled'), (card, slot) => {
        const frames = Array.from({ length: 97 }, (_, i) => {
          const phase = 2 * Math.PI * (i / 96 + slot / pageCount - 0.25)
          const angle = phase - ((3.2 * Math.PI) / 180) * Math.sin(4 * phase)
          return {
            translate: 0.445 * width * Math.cos(angle) + 'px ' + 0.335 * width * Math.sin(angle) + 'px',
          }
        })
        const motion = card.animate(frames, { duration: 44000, iterations: Infinity })
        motion.currentTime = time
        return motion
      })
    })
    const delay = cardTiming.release + cardTiming.stagger * pageCount
    const timer = setTimeout(() => resize.observe(root), delay * 1000)
    return () => {
      clearTimeout(timer)
      resize.disconnect()
      stop()
    }
  }, [expanded, switching, open, previewing, reduce, folderVisible, fan, pageCount])
}
