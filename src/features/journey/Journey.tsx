import upi from '../../../assets/journey-upi.webp'
import school from '../../../assets/journey-sman.webp'
import himarpl from '../../../assets/journey-himarpl.webp'
import hipmi from '../../../assets/journey-hipmi.webp'
import { Trophy } from 'lucide-react'
import { memo, useEffect, useRef, useState } from 'react'
import { useCopy } from '../../content/data'
import './journey.css'

import { AwardDialog } from '../achievements/AwardDialog'

export default memo(function Journey() {
  const { journey: copy } = useCopy()
  const [open, setOpen] = useState(false)
  const badge = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (location.hash === '#journey')
      document.getElementById('journey')?.scrollIntoView({ behavior: 'instant' })
  }, [])
  const education = [
    {
      logo: upi,
      date: copy.present,
      name: 'Universitas Pendidikan Indonesia',
      detail: copy.program,
      organizations: [
        { logo: himarpl, year: '2026', name: 'HIMARPL', role: copy.commission },
        { logo: hipmi, year: '2025', name: 'HIPMI PT UPI Cibiru', role: copy.business },
      ],
    },
    { logo: upi, date: '2024', name: copy.enrollment },
    { logo: school, date: '2021 – 2024', name: 'SMAN 1 Cikarang Selatan', detail: copy.location },
  ]
  return (
    <section id="journey" className="journey" tabIndex={-1} aria-labelledby="journey-title">
      <div className="journey-heading">
        <div className="mode">04 &nbsp; // &nbsp; {copy.label}</div>
        <h2 id="journey-title">
          {copy.title}{' '}
          <span className="journey-second">
            <span>&amp;</span> {copy.second}
          </span>
          <span>.</span>
        </h2>
        <p>{copy.intro}</p>
      </div>
      <ol className="journey-list">
        {education.map(({ logo, name, date, detail, organizations }) => (
          <li key={name}>
            <div className="journey-node" aria-hidden="true">
              <img src={logo} alt="" decoding="async" fetchPriority="low" />
            </div>
            <div className="journey-copy">
              <small>{date}</small>
              <h3>{name}</h3>
              {detail && <p>{detail}</p>}
            </div>
            {organizations && (
              <ul className="campus" aria-label={copy.organizations}>
                {organizations.map(({ logo, year, name, role }) => (
                  <li key={name}>
                    <span className="campus-icon" aria-hidden="true">
                      <img
                        src={logo}
                        className={logo === hipmi ? 'hipmi' : 'himarpl'}
                        alt=""
                        decoding="async"
                        fetchPriority="low"
                      />
                    </span>
                    <div className="campus-role">
                      <strong>{name}</strong>
                      <time dateTime={year}>{year}</time>
                      <p>{role}</p>
                      {logo === himarpl && (
                        <button
                          ref={badge}
                          className="journey-award"
                          aria-haspopup="dialog"
                          onClick={() => setOpen(true)}
                        >
                          <Trophy size={15} aria-hidden="true" />
                          {copy.badge}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
      {open && (
        <AwardDialog
          id="best"
          onClose={() => {
            setOpen(false)
            requestAnimationFrame(() => badge.current?.focus({ preventScroll: true }))
          }}
        />
      )}
    </section>
  )
})
