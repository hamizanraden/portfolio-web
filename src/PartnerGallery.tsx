import { useEffect, useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useCopy } from './data'

// Each slot represents a distinct project. Replace sample covers with partner photos.
const entries = [
  { preview: 'himatun', photo: 'partners/meals.png' },
  { preview: 'friday' },
  { preview: 'kumar' },
  { preview: 'office' },
  { preview: 'ucl' },
  { preview: 'maze' },
  { preview: 'integral' },
]

export default function PartnerGallery() {
  const { partners, rail, folder, close, projects } = useCopy()
  const gallery = entries.flatMap(({preview, photo}) => {
    const project = projects.find(item => item.preview === preview)
    return project ? [{
      ...project, photo: Boolean(photo),
      src: import.meta.env.BASE_URL + (photo ?? `projects/${preview}.webp`),
      thumb: import.meta.env.BASE_URL + (photo ?? `projects/thumbs/${preview}.webp`),
    }] : []
  })
  const reduce = useReducedMotion()
  const [order, setOrder] = useState(() => gallery.map((_, i) => i))
  const active = order[0]
  const current = gallery[active]
  useEffect(() => {
    if (location.hash === '#partners') document.getElementById('partners')?.scrollIntoView({behavior:'instant'})
  }, [])

  function select(slot: number) {
    setOrder(current => {
      const next = [...current]
      next[0] = current[slot]
      next[slot] = current[0]
      return next
    })
  }
  function step(delta: number) {
    select(order.indexOf((active + delta + gallery.length) % gallery.length))
  }
  const controls = <>
    <button aria-label={partners.previous} onClick={() => step(-1)}><ArrowLeft/></button>
    <button aria-label={partners.next} onClick={() => step(1)}><ArrowRight/></button>
  </>
  const reveal = {
    hidden: { opacity: 0, y: 22 },
    visible: { opacity: 1, y: 0, transition: { duration: .52 } },
  }
  return <motion.div className="partner-inner" initial={reduce ? false : 'hidden'} whileInView="visible"
      viewport={{ once: true, amount: .12 }} variants={{visible:{transition:{staggerChildren:.065}}}}>
      <motion.div variants={reveal} className="mode">04 &nbsp; // &nbsp; {rail.partners} · {partners.sample}</motion.div>
      <motion.div variants={reveal} className="partner-intro">
        <motion.h2 key={current.name} id="partner-name" initial={reduce ? false : {opacity:0,y:6}}
          animate={{opacity:1,y:0}}>{current.name}{!current.name.endsWith('.') && <span>.</span>}</motion.h2>
        <motion.p key={current.preview} initial={reduce ? false : {opacity:0,y:6}}
          animate={{opacity:1,y:0}}>{current.description}</motion.p>
      </motion.div>
      <Dialog.Root>
        <div className="partner-gallery" role="group" aria-label={partners.gallery}>
          <motion.div variants={reveal} className="partner-feature">
            <Dialog.Trigger className="partner-image" aria-label={partners.enlarge + ' · ' + current.name}>
              <AnimatePresence initial={false}>
                <motion.img key={active} src={current.src} alt={current.name} loading="lazy" decoding="async"
                  srcSet={current.photo ? undefined : current.thumb + ' 640w, ' + current.src + ' 1280w'}
                  sizes="(max-width: 759px) 90vw, 480px"
                  data-screen={!current.photo}
                  initial={{opacity:0,scale:reduce ? 1 : 1.04}} animate={{opacity:1,scale:1}}
                  exit={{opacity:0}} transition={{duration:reduce ? 0 : .32}}/>
              </AnimatePresence>
              <Maximize2/>
            </Dialog.Trigger>
          </motion.div>
          <div className="partner-grid">
            {order.slice(1).map((id, i) => (
              <motion.button key={i} className="partner-image" variants={reveal} onClick={() => select(i+1)}>
                <img decoding="async" src={gallery[id].thumb} alt="" loading="lazy"/>
                <span>{gallery[id].name}</span>
              </motion.button>
            ))}
          </div>
        </div>
        <div className="partner-footer">
          <div className="partner-navigation">
            <div aria-live="polite" aria-atomic="true">
              <small>{String(active+1).padStart(2,'0')} / {String(gallery.length).padStart(2,'0')}</small>
              <strong>{current.type}</strong>
            </div>
            {controls}
          </div>
          {current.repo && <a href={`https://github.com/hamizanraden/${current.repo}`} target="_blank" rel="noopener noreferrer">
            {folder.source}<ArrowUpRight/>
          </a>}
        </div>
        <Dialog.Portal>
          <Dialog.Overlay className="project-shade"/>
          <Dialog.Content className="partner-viewer" aria-describedby={undefined} onKeyDown={event => {
            if (event.key === 'ArrowRight') step(1)
            if (event.key === 'ArrowLeft') step(-1)
          }}>
            <img src={current.src} alt={current.name}/>
            <div className="partner-navigation">
              <Dialog.Title>{current.name}</Dialog.Title>
              {controls}
              <Dialog.Close aria-label={close}><X/></Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </motion.div>
}
