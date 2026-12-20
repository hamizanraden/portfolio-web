// Both sound effects can be mounted independently, including in StrictMode.
let shared: AudioContext | undefined
const listeners = new Set<() => void>()

export function acquireAudio(onChange: () => void) {
  if (!shared) {
    try {
      shared = new AudioContext()
    } catch {
      return
    }
    shared.onstatechange = () => listeners.forEach(notify => notify())
  }
  listeners.add(onChange)
  return shared
}

export function releaseAudio(onChange: () => void) {
  if (!listeners.delete(onChange) || listeners.size || !shared) return
  shared.onstatechange = null
  void shared.close()
  shared = undefined
}
