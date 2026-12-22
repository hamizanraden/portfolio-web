// Both sound effects can be mounted independently, including in StrictMode.
let shared: AudioContext | undefined
const listeners = new Set<() => void>()

// Open only the default output. On supporting browsers a silent context
// avoids synchronously waiting for the audio device during the first frame.
export function warmAudio(ready: () => void) {
  if (shared || !window.AudioContext || !('setSinkId' in AudioContext.prototype)) {
    ready()
    return
  }
  let candidate: AudioContext & { setSinkId(id: string): Promise<void> }
  try {
    const options = { sinkId: { type: 'none' }, latencyHint: 'interactive' as const }
    candidate = new AudioContext(options) as typeof candidate
  } catch {
    ready()
    return
  }
  let cancelled = false
  void candidate.setSinkId('').then(
    () => {
      // A gesture may already have unlocked another context while connecting.
      if (cancelled || shared) {
        void candidate.close()
        return
      }
      shared = candidate
      shared.onstatechange = notifyListeners
      ready()
      if (!listeners.size && shared === candidate) {
        shared = undefined
        void candidate.close()
      }
    },
    () => {
      void candidate.close()
      if (!cancelled) ready()
    },
  )
  return () => {
    cancelled = true
  }
}

function notifyListeners() {
  listeners.forEach((notify) => notify())
}

export function acquireAudio(onChange: () => void) {
  if (!shared) {
    try {
      shared = new AudioContext()
    } catch {
      return
    }
    shared.onstatechange = notifyListeners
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
