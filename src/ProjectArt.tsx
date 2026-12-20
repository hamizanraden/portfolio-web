import { useState, type SyntheticEvent } from 'react'
import { useCopy } from './data'

type ArtProps = { preview: string, thumbnail?: boolean }

// Future projects can ship a full preview before their thumbnails are generated.
function loadOriginal(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget
  if (image.src.includes('/projects/thumbs/')) image.src = image.src.replace('/projects/thumbs/', '/projects/')
}

function Phones({ preview, selected = -1, thumbnail }: ArtProps & { selected?: number }) {
  const { mockup } = useCopy()
  return <div className="phone-cover" data-zoom={selected >= 0}>
    {mockup.screens.map((label, i) => (selected < 0 || selected === i) &&
      <div className="phone-shell" key={i}>
        <img src={`${import.meta.env.BASE_URL}projects/${thumbnail ? 'thumbs/' : ''}${preview}-${i}.webp`} alt={label} draggable={false} decoding="async" onError={thumbnail ? loadOriginal : undefined}/>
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

export default function ProjectArt({ preview, thumbnail }: ArtProps) {
  if (preview === 'saku') return <Phones preview={preview} thumbnail={thumbnail}/>
  return <img className="project-art" src={`${import.meta.env.BASE_URL}projects/${thumbnail ? 'thumbs/' : ''}${preview}.webp`}
    width={1280} height={768} alt="" draggable={false} decoding="async" onError={thumbnail ? loadOriginal : undefined} />
}

