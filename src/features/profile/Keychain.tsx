import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../../shared/useReducedMotion'
import { animateChain, charms } from './keychainMotion'
import { useCopy } from '../../content/data'
import portrait from '../../../assets/keychain.webp'

const chrome = 'url(#kc-metal)'
const ruby = 'url(#kc-ruby)'
const paper = 'url(#kc-paper)'
const steel = [
  '#54545b',
  '#c1c0c6',
  '#eeeef0',
  '#99989f',
  '#74737c',
  '#aaa9af',
  '#dad9de',
  '#84838b',
  '#55545e',
]
function Materials() {
  return (
    <defs>
      <linearGradient id="kc-metal" x2="95%" y2="32%">
        {steel.map((color, i) => (
          <stop key={i} offset={i / 8} stopColor={color} />
        ))}
      </linearGradient>
      <linearGradient id="kc-ruby" x2="80%" y2="100%">
        <stop stopColor="#b96477" />
        <stop offset=".4" stopColor="#994252" />
        <stop offset="1" stopColor="#632535" />
      </linearGradient>
      <linearGradient id="kc-paper" x2="70%" y2="100%">
        <stop stopColor="white" />
        <stop offset=".55" stopColor="#e8e5e1" />
        <stop offset="1" stopColor="#aba9aa" />
      </linearGradient>
      <linearGradient id="kc-black" x2="100%" y2="25%">
        <stop stopColor="#34343b" />
        <stop offset=".45" stopColor="#1b1b20" />
        <stop offset="1" stopColor="#101013" />
      </linearGradient>
      <clipPath id="kc-photo">
        <rect x="-52" y="125" width="104" height="107" rx="5" />
      </clipPath>
      <filter id="kc-shadow" x="-28%" y="-18%" width="156%" height="140%">
        <feDropShadow dx="3" dy="7" stdDeviation="5" floodOpacity=".42" />
      </filter>
    </defs>
  )
}

function Clasp() {
  const hook = 'M-34 -68 V-101 A34 34 0 0 1 34 -101 V-68'
  return (
    <>
      <path d={hook} stroke="#37373d" strokeWidth="19" />
      <path d={hook} stroke={chrome} strokeWidth="16" />
      <path d={hook} stroke="#fff" opacity=".55" strokeWidth="2" transform="translate(-3 -2)" />
      <circle cy="0" r="37" stroke="#48484f" strokeWidth="11" />
      <circle cy="0" r="37" stroke={chrome} strokeWidth="9" />
      <circle cy="0" r="39" stroke="#eee" opacity=".7" strokeWidth="1" />
      <rect x="-19" y="-60" width="38" height="40" rx="9" fill={chrome} stroke="#444" />
      <rect x="-45" y="-80" width="90" height="34" rx="7" fill={chrome} stroke="#777" />
      <rect x="-43" y="-78" width="86" height="29" rx="5" fill="url(#kc-black)" />
      <circle cx="-33" cy="-63" r="3" fill="#cc8491" />
      <path d="M-10 -70 L-3 -63 -10 -56 M1 -56 H12" stroke="#fafafa" strokeWidth="3" />
      <path d="M-14 -27 H14" stroke="white" opacity=".8" />
      <rect x="-45" y="-140" width="90" height="165" fill="transparent" />
    </>
  )
}

function Badge() {
  return (
    <>
      <rect x="-64" y="63" width="128" height="236" rx="17" fill={chrome} stroke="#666" />
      <rect x="-62" y="63" width="124" height="232" rx="15" fill="url(#kc-black)" stroke="#65656e" />
      <text x="-51" y="114" fill="#fafafa" fontSize="18" fontWeight="700" letterSpacing="-1">
        RADEN<tspan fill="#cc8491">.DEV</tspan>
      </text>
      <g clipPath="url(#kc-photo)">
        <rect x="-52" y="125" width="104" height="107" fill="#462a34" />
        <circle cy="169" r="37" stroke="#cc8491" strokeWidth="1" />
        <circle cy="169" r="43" stroke="#cc8491" strokeWidth="1" strokeDasharray="2 4" />
        <circle cx="29" cy="146" r="3" fill="#f4bcc6" />
        <image href={portrait} x="-55" y="131" width="110" height="159" style={{ filter: 'grayscale(.7)' }} />
      </g>
      <g fill="#d7d6db" fontFamily="JetBrains">
        <text y="249" fontSize="10" letterSpacing="1" textAnchor="middle">
          BANDUNG • ID
        </text>
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={i} x={-51 + 3.4 * i} y="260" width={1 + ((i * 7) % 5) * 0.45} height="19" />
        ))}
      </g>
    </>
  )
}

function Ribbon() {
  return (
    <>
      <rect x="-35" y="63" width="70" height="285" rx="13" fill={ruby} stroke="#632535" strokeWidth="3" />
      <rect
        x="-29"
        y="69"
        width="58"
        height="272"
        rx="8"
        stroke="#f0bdc5"
        opacity=".65"
        strokeWidth="1.4"
        strokeDasharray="4 3"
      />
      <text
        transform="translate(-11 110) rotate(90)"
        fontSize="34"
        fontWeight="700"
        letterSpacing="-2"
        fill="#fff"
      >
        RADEN<tspan fill="#efbec7">.DEV</tspan>
      </text>
      <path d="M-18 314 H18 M-18 321 H18" stroke="#e7acb7" strokeWidth="3" />
    </>
  )
}

function Code() {
  const shape = 'M-18 72 Q0 51 18 72 L84 179 Q98 206 69 207 H-69 Q-98 206 -84 179 Z'
  return (
    <>
      <path d={shape} fill={ruby} transform="translate(1 4)" stroke="#994252" strokeWidth="4" />
      <path d={shape} fill="url(#kc-black)" stroke="#79737a" strokeWidth="1.5" />
      <path d="M-30 130 L-53 149 -30 168 M30 130 L53 149 30 168" stroke="#fafafa" strokeWidth="8" />
      <path d="M9 121 L-9 176" stroke="#cc8491" strokeWidth="8" />
      <text textAnchor="middle" y="194" fontSize="10" fill="#d1cdd2" fontFamily="JetBrains" letterSpacing="2">
        SOFTWARE
      </text>
    </>
  )
}

function OrbitCoin() {
  return (
    <g transform="translate(0 151)">
      <circle r="89" fill={chrome} stroke="#777" />
      <circle r="85" fill={paper} stroke="#fafafa" />
      <g transform="rotate(61)">
        <circle r="74" stroke="#7e747d" strokeWidth="1.5" strokeDasharray="1 5" />
        <circle r="53" stroke="#994252" strokeWidth="1.5" />
        <ellipse rx="71" ry="32" transform="rotate(-22)" stroke="#994252" strokeWidth="2" />
        <circle cx="49" cy="-41" r="6" fill="#994252" />
        <circle r="35" fill="#19191e" />
        <text textAnchor="middle" y="10" fontSize="29" letterSpacing="-2" fontWeight="700" fill="#fafafa">
          RH<tspan fill="#cc8491">.</tspan>
        </text>
      </g>
    </g>
  )
}

export default function Keychain({ jingle }: { jingle: (speed: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { about, photo } = useCopy()
  useEffect(() => animateChain(ref.current!, !!reduce, jingle), [reduce, jingle])
  const labels = ['RH', 'Raden.dev', photo, '</>']
  return (
    <div className="chain-art" ref={ref} role="group" aria-label={about.drag}>
      <div data-assembly="">
        <svg className="chain-clasp" viewBox="0 0 500 520">
          <Materials />
          <g transform="translate(250 151)" tabIndex={0} role="button" aria-label={about.drag} data-part="-1">
            <Clasp />
          </g>
        </svg>
        {/* Each charm has a small independent surface, pivoting at the clasp. */}
        {[OrbitCoin, Ribbon, Badge, Code].map((Tag, i) => (
          <svg
            key={i}
            className="chain-charm"
            viewBox="-115 0 230 380"
            style={{ transform: 'rotate(' + charms[i].rest + 'deg)' }}
          >
            <g data-part={i} tabIndex={0} role="button" aria-label={labels[i]}>
              <g filter="url(#kc-shadow)">
                <Tag />
                <circle cy="82" r="10" fill="#29272c" stroke={chrome} strokeWidth="5" />
              </g>
              <ellipse cy="55" rx="8" ry="30" stroke="#343138" strokeWidth="6" />
              <ellipse cy="55" rx="8" ry="30" stroke={chrome} strokeWidth="4" />
              <ellipse cy="55" rx="8" ry="30" stroke="transparent" strokeWidth="16" />
            </g>
          </svg>
        ))}
      </div>
    </div>
  )
}
