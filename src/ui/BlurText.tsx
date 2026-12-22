// Adapted from React Bits BlurText-TS-TW, limited to a single reveal by word.
import { Fragment } from 'react'

export default function BlurText({ text }: { text: string }) {
  return (
    <h1 aria-label={text}>
      {text.split(' ').map((word, index) => (
        <Fragment key={word}>
          {index > 0 && ' '}
          <span
            className="inline-block reveal-word"
            aria-hidden="true"
            style={{ animationDelay: index * 80 + 'ms' }}
          >
            {word}
          </span>
        </Fragment>
      ))}
    </h1>
  )
}
