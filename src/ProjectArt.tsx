import { useState } from 'react'
import { useCopy } from './data'

function Phones({ preview, selected = -1 }: { preview: string, selected?: number }) {
  const { mockup } = useCopy()
  return <div className="phone-cover" data-zoom={selected >= 0}>
    {mockup.screens.map((label, i) => (selected < 0 || selected === i) &&
      <div className="phone-shell" key={i}>
        <img src={`${import.meta.env.BASE_URL}projects/${preview}-${i}.webp`} alt={label} draggable={false}/>
      </div>)}
  </div>
}

export function MobileGallery({ preview }: { preview: string }) {
  const [selected, setSelected] = useState(-1)
  const { mockup } = useCopy()
  return <>
    <Phones preview={preview} selected={selected}/>
    <div className="phone-tabs">
      {[mockup.all, ...mockup.screens].map((label, i) =>
        <button key={label} aria-pressed={selected === i - 1}
          onClick={() => setSelected(i - 1)}>{label}</button>)}
    </div>
  </>
}

export default function ProjectArt({ preview }: { preview: string }) {
  if (preview === 'saku') return <Phones preview={preview}/>
  return <img className="project-art" src={`${import.meta.env.BASE_URL}projects/${preview}.webp`}
    width={1280} height={768} alt="" draggable={false} />
}

