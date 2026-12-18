// Adapted from React Bits BlurText-TS-TW, limited to a single reveal by word.
import { Fragment } from 'react'
import { motion, useReducedMotion } from 'motion/react'

export default function BlurText({ text }: { text: string }) {
  const reduce = useReducedMotion()
  if (reduce) return <h1>{text}</h1>
  return (
    <h1 aria-label={text}>
      {text.split(' ').map((word, index) => (
        <Fragment key={word}>
          {index > 0 && ' '}
          <motion.span className="inline-block" aria-hidden="true"
            initial={{ filter: 'blur(6px)', opacity: 0, y: 10 }}
            animate={{ filter: 'blur(0px)', opacity: 1, y: 0 }}
            transition={{ duration: 0.62, delay: index * 0.08, ease: [0.33, 1, 0.68, 1] }}>
            {word}
          </motion.span>
        </Fragment>
      ))}
    </h1>
  )
}
