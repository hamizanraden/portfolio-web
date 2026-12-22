import { acquireAudio, releaseAudio, warmAudio } from '../../shared/audio'

// Short, inharmonic resonances with a noisy attack, like metal on metal.
const pitches = [0.76, 0.92, 1.08, 1.26]
function strike(context: AudioContext) {
  const rate = context.sampleRate
  const buffer = context.createBuffer(1, Math.ceil(rate * 0.22), rate)
  const samples = buffer.getChannelData(0)
  const modes = [
    [810, 0.24, 0.009],
    [1960, 0.34, 0.029],
    [3010, 0.23, 0.042],
    [4590, 0.16, 0.024],
    [6480, 0.13, 0.017],
    [8810, 0.08, 0.012],
  ]
  // Advance each damped sine using its two previous samples. This keeps
  // trigonometry and exponentials out of the per-sample loop.
  const noiseDecay = Math.exp(-1 / (rate * 0.003))
  let noise = 0.85
  for (let i = 0; i < samples.length; i++) {
    samples[i] = (Math.random() - 0.5) * noise
    noise *= noiseDecay
  }
  for (const [hz, amplitude, decay] of modes) {
    const angle = (2 * Math.PI * hz) / rate
    const damping = Math.exp(-1 / (rate * decay))
    const a = 2 * damping * Math.cos(angle),
      b = damping * damping
    let previous = 0,
      current = amplitude * damping * Math.sin(angle)
    for (let i = 1; i < samples.length; i++) {
      samples[i] += current
      const next = a * current - b * previous
      previous = current
      current = next
    }
  }
  const attack = rate * 0.0005
  for (let i = 0; i < attack; i++) samples[i] *= i / attack
  return buffer
}

export function createKeychainSound() {
  let context: AudioContext | undefined
  let sample: AudioBuffer | undefined
  let nextHit = 0
  let muted = false
  let pending: { speed: number; time: number } | undefined

  // A swipe can arrive while the output device is still connecting. Keep
  // only the latest impact instead of opening another device on that frame.
  let cancelWarmup: (() => void) | undefined
  function warm() {
    if (muted || context || cancelWarmup) return
    cancelWarmup = warmAudio(() => {
      cancelWarmup = undefined
      prepare()
      if (pending && context?.state === 'suspended') unlock()
      onState()
    })
  }
  function prepare() {
    if (muted || !window.AudioContext) return
    context ??= acquireAudio(onState)
    if (context) sample ??= strike(context)
  }
  function unlock() {
    prepare()
    if (context?.state === 'suspended') void context.resume().catch(() => {})
  }
  function onState() {
    if (context?.state !== 'running' || !pending) return
    const hit = pending
    pending = undefined
    if (performance.now() - hit.time < 250) play(hit.speed)
  }
  function close() {
    cancelWarmup?.()
    cancelWarmup = undefined
    pending = undefined
    releaseAudio(onState)
    context = undefined
    sample = undefined
    nextHit = 0
  }
  function play(speed: number) {
    if (muted || document.hidden || speed < 0.85) return
    if (!context) {
      pending = { speed, time: performance.now() }
      warm()
      return
    }
    if (context.state === 'suspended' && !pending) unlock()
    if (context.state !== 'running') {
      pending = { speed, time: performance.now() }
      return
    }
    pending = undefined
    const now = context.currentTime
    if (now < nextHit) return
    const strength = Math.min(1, speed / 5)
    nextHit = now + 0.21 - strength * 0.1
    if (!sample) return
    const start = Math.floor(Math.random() * pitches.length)
    const count = strength > 0.65 ? 3 : strength > 0.3 ? 2 : 1
    for (let i = 0; i < count; i++) {
      const source = context.createBufferSource()
      source.buffer = sample
      source.playbackRate.value = pitches[(start + i) % pitches.length] * (0.94 + Math.random() * 0.12)
      const gain = context.createGain()
      gain.gain.value = 0.16 * strength * Math.pow(0.66, i)
      source.connect(gain).connect(context.destination)
      source.start(now + i * (0.025 + Math.random() * 0.017))
    }
  }
  function setMuted(value: boolean) {
    if (muted === value) return
    muted = value
    if (muted) close()
    else unlock()
  }
  return { warm, unlock, play, setMuted, close }
}
