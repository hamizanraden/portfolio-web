import { useEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { siGithub, siInstagram } from 'simple-icons'
import { email, socialProfiles, useCopy } from '../../content/data'
import './contact.css'

const socialIcons = {
  GitHub: siGithub.path,
  LinkedIn:
    'M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2ZM4.4 9.2v10.4h3.2V9.2ZM6 4a1.85 1.85 0 1 0 0 3.7A1.85 1.85 0 1 0 6 4Zm4 5.2v10.4h3.2v-5.2c0-1.5.5-2.6 2-2.6 1.45 0 1.7 1.15 1.7 2.6v5.2h3.2v-5.9c0-3-1-4.8-3.8-4.8-1.6 0-2.7.85-3.2 1.7V9.2Z',
  Instagram: siInstagram.path,
}

export default function ContactSection() {
  const { contact, reach, rail } = useCopy()
  const section = useRef<HTMLElement>(null)
  const address = useRef<HTMLSpanElement>(null)
  const [status, setStatus] = useState<'copied' | 'manual' | null>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (location.hash === '#contact') section.current?.scrollIntoView({ behavior: 'instant' })
  }, [])
  useEffect(() => {
    if (!status) return
    const timer = window.setTimeout(() => setStatus(null), 2400)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('copied')
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current)
      setStatus('manual')
    }
  }

  return (
    <section
      id="contact"
      className="contact-section"
      ref={section}
      tabIndex={-1}
      aria-labelledby="contact-title"
    >
      <motion.div
        className="contact-main"
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.58, ease: [0.22, 0.8, 0.25, 1] }}
      >
        <div className="contact-hero">
          <div className="contact-mark">
            <div className="mode">06 &nbsp; // &nbsp; {contact}</div>
            <div className="contact-seal" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <defs>
                  <path id="seal-path" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
                </defs>
                <text>
                  <textPath href="#seal-path" textLength="288">
                    RADEN.DEV ✳ SOFTWARE ENGINEERING ✳{' '}
                  </textPath>
                </text>
              </svg>
              <b>&gt;_</b>
            </div>
          </div>
          <div className="contact-headline">
            <h2 id="contact-title">
              {reach.heading}
              <br />
              <em>{reach.emphasis}.</em>
            </h2>
            <a href={'mailto:' + email}>
              {reach.action} <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="contact-divider">
          <small>Bandung, Indonesia</small>
          <a href="#top">
            {reach.top} <ArrowUp aria-hidden="true" />
          </a>
        </div>
        <footer className="contact-panels">
          <div className="contact-info">
            <strong>
              RADEN<span>.DEV</span>
            </strong>
            <p>{reach.intro}</p>
            <nav aria-label={rail.label}>
              <a href="#profile">{rail.profile}</a>
              <a href="#projects">{rail.projects}</a>
              <a href="#journey">{rail.journey}</a>
              <a href="#achievements">{rail.awards}</a>
            </nav>
            <small>© {new Date().getFullYear()} Raden Hamizan Rizky Kusuma</small>
          </div>
          <div className="contact-connect">
            <h3>{reach.socials}</h3>
            <nav className="contact-socials" aria-label={reach.socials}>
              {Object.entries(socialProfiles).map(([name, url]) => (
                <a key={name} href={url} target="_blank" rel="noopener noreferrer" aria-label={name}>
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                    <path fillRule="evenodd" d={socialIcons[name as keyof typeof socialIcons]} />
                  </svg>
                  <span aria-hidden="true">{name}</span>
                </a>
              ))}
            </nav>
            <div className="contact-email">
              <a href={'mailto:' + email}>
                <Mail aria-hidden="true" />
                <span ref={address}>{email}</span>
              </a>
              <button onClick={copyEmail} aria-label={reach.copy} title={reach.copy}>
                {status === 'copied' ? <Check /> : <Copy />}
              </button>
            </div>
            <small role="status">{status && reach[status]}</small>
          </div>
        </footer>
      </motion.div>
    </section>
  )
}
