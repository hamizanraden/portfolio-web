import { useState, type SyntheticEvent } from 'react'
import { translations, useCopy } from '../../content/data'

type ArtProps = { preview: string; thumbnail?: boolean }

// Future projects can ship a full preview before their thumbnails are generated.
function loadOriginal(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget
  if (image.src.includes('/projects/thumbs/'))
    image.src = image.src.replace('/projects/thumbs/', '/projects/')
}

type MobilePreview = keyof ReturnType<typeof useCopy>['mockup']['screens']

export function isMobilePreview(preview: string): preview is MobilePreview {
  return Object.prototype.hasOwnProperty.call(translations.en.mockup.screens, preview)
}

function Phones({
  preview,
  selected = -1,
  thumbnail,
  onSelect,
}: ArtProps & { preview: MobilePreview; selected?: number; onSelect?: (index: number) => void }) {
  const { mockup } = useCopy()
  return (
    <div className="phone-cover" data-project={preview} data-zoom={selected >= 0}>
      {mockup.screens[preview].map((label, i) => {
        if (selected >= 0 && selected !== i) return null
        const src = `${import.meta.env.BASE_URL}projects/${thumbnail ? 'thumbs/' : ''}${preview}-${i}.webp`
        const screen = (
          <img
            src={src}
            alt={label}
            draggable={false}
            decoding="async"
            onError={thumbnail ? loadOriginal : undefined}
          />
        )
        if (!onSelect)
          return (
            <div className="phone-shell" key={i}>
              {screen}
            </div>
          )
        return selected < 0 ? (
          <button className="phone-shell" key={i} onClick={() => onSelect(i)}>
            {screen}
          </button>
        ) : (
          <a className="phone-shell" key={i} href={src} target="_blank" rel="noopener noreferrer">
            {screen}
          </a>
        )
      })}
    </div>
  )
}

export function MobileGallery({ preview }: { preview: MobilePreview }) {
  const [selected, setSelected] = useState(-1)
  const { mockup } = useCopy()
  return (
    <>
      <Phones preview={preview} selected={selected} onSelect={setSelected} />
      <div className="phone-tabs">
        {[mockup.all, ...mockup.screens[preview]].map((label, i) => (
          <button key={label} aria-pressed={selected === i - 1} onClick={() => setSelected(i - 1)}>
            {label}
          </button>
        ))}
      </div>
    </>
  )
}

export default function ProjectArt({ preview, thumbnail }: ArtProps) {
  if (isMobilePreview(preview)) return <Phones preview={preview} thumbnail={thumbnail} />
  return (
    <img
      className="project-art"
      src={`${import.meta.env.BASE_URL}projects/${thumbnail ? 'thumbs/' : ''}${preview}.webp`}
      width={1280}
      height={768}
      alt=""
      draggable={false}
      decoding="async"
      onError={thumbnail ? loadOriginal : undefined}
    />
  )
}
