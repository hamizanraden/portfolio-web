// Short, inharmonic resonances with a noisy attack, like metal on metal.
const pitches = [.76, .92, 1.08, 1.26]
function strike(context: AudioContext) {
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, Math.ceil(rate * .22), rate)
  const samples = buffer.getChannelData(0)
  const modes = [
    [810, .24, .009], [1960, .34, .029], [3010, .23, .042],
    [4590, .16, .024], [6480, .13, .017], [8810, .08, .012],
  ]
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    let value = (Math.random() - .5) * .85 * Math.exp(-t / .003)
    for (const [hz, amplitude, decay] of modes) {
      value += amplitude * Math.sin(2 * Math.PI * hz * t) * Math.exp(-t / decay)
    }
    samples[i] = value * Math.min(1, t / .0005)
  }
  return buffer
}

export function createKeychainSound() {
  let context: AudioContext | undefined
  let sample: AudioBuffer | undefined
  let nextHit = 0
  let muted = false
  let pending: { speed: number; time: number } | undefined

  function unlock() {
    if (muted || !window.AudioContext) return
    if (!context) {
      context = new AudioContext()
      context.onstatechange = () => {
        if (context?.state !== 'running' || !pending) return
        const hit = pending
        pending = undefined
        // Never replay an old swing after a delayed autoplay permission.
        if (performance.now() - hit.time < 250) play(hit.speed)
      }
    }
    if (context.state === 'suspended') void context.resume().catch(() => {})
  }
  function close() {
    pending = undefined
    if (context) context.onstatechange = null
    void context?.close()
    context = undefined
    sample = undefined
    nextHit = 0
  }
  function play(speed: number) {
    if (muted || document.hidden || speed < .85) return
    if (!context) unlock()
    if (!context) return
    if (context.state !== 'running') {
      pending = { speed, time: performance.now() }
      return
    }
    pending = undefined
    const now = context.currentTime
    if (now < nextHit) return
    const strength = Math.min(1, speed / 5)
    nextHit = now + .21 - strength * .1
    // Synthesize once on the first audible hit, then vary the pitch at playback.
    sample ??= strike(context)
    const start = Math.floor(Math.random() * pitches.length)
    const count = strength > .65 ? 3 : strength > .3 ? 2 : 1
    for (let i = 0; i < count; i++) {
      const source = context.createBufferSource()
      source.buffer = sample
      source.playbackRate.value = pitches[(start+i) % pitches.length] * (.94 + Math.random() * .12)
      const gain = context.createGain()
      gain.gain.value = .16 * strength * Math.pow(.66, i)
      source.connect(gain).connect(context.destination)
      source.start(now + i * (.025 + Math.random() * .017))
    }
  }
  function setMuted(value: boolean) {
    if (muted === value) return
    muted = value
    if (muted) close()
    else unlock()
  }
  return { unlock, play, setMuted, close }
}
