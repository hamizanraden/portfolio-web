import { useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import './intro.css'

const seenKey = 'raden.intro.seen'

function firstVisit() {
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (new URLSearchParams(location.search).get('intro') === '1') return true
  try {
    return sessionStorage.getItem(seenKey) !== '1'
  } catch {
    return false
  }
}

export default function Intro({ children }: { children: ReactNode }) {
  const [show, setShow] = useState(firstVisit)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!show) return
    const finish = () => setShow(false)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Enter') {
        event.preventDefault()
        finish()
      }
    }
    const timer = window.setTimeout(finish, 920)
    window.addEventListener('keydown', onKey)
    try {
      sessionStorage.setItem(seenKey, '1')
    } catch {
      finish()
    }
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [show])

  return (
    <>
      <div style={{display: 'contents'}} inert={show && !reduce}>{children}</div>
      <AnimatePresence>
        {show && !reduce && (
          <motion.div className="intro" key="intro" role="region" aria-label="Raden Hamizan Rizky Kusuma portfolio"
            exit={{ opacity: 0, y: '-8%' }} transition={{ duration: 0.26, ease: 'easeInOut' }}>
            <div className="intro-mark">
              <svg viewBox="0 0 600 360" aria-hidden="true">
                <g transform="rotate(-12 300 180)">
                  <ellipse cx="300" cy="180" rx="273" ry="125" strokeDasharray="2 6" opacity=".32" />
                  <motion.ellipse cx="300" cy="180" rx="254" ry="110"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                    transition={{ duration: .82, ease: 'easeInOut' }} />
                  <motion.circle cx="554" cy="180" r="6" fill="currentColor"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} />
                </g>
              </svg>
              <motion.div className="intro-word" aria-hidden="true"
                initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.5, ease: 'easeOut' }}>
                <b>&gt;_</b>RADEN<motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.32, duration: 0.32 }}>.DEV</motion.span>
              </motion.div>
            </div>
            <button className="intro-skip" onClick={() => setShow(false)}>Skip intro <ArrowRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
