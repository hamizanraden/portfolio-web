import { acquireAudio, releaseAudio } from '../../shared/audio'
import { useEffect, useRef } from 'react'

type FolderAction = 'turn' | 'open' | 'close' | 'hoverCard' | 'slide' | 'land'

export function useFolderSound(muted: boolean) {
  const stateListener = useRef<(() => void) | null>(null)
  const audio = useRef<AudioContext | null>(null)
  const noise = useRef(new Map<number, AudioBuffer>())
  const folderMix = useRef<GainNode | null>(null)
  const nextSlide = useRef(0)
  const nextHover = useRef(0)
  // Audio permission changes should never trigger a render of the card stack.
  const audioHint = useRef<HTMLElement>(null)
  const pending = useRef<number | null>(null)

  function prepare() {
    if (muted || !window.AudioContext) return
    if (!audio.current) {
      const update = () => {
        const ctx = audio.current
        if (!ctx) return
        audioHint.current?.toggleAttribute('data-blocked', ctx.state !== 'running')
        if (ctx.state !== 'running' || pending.current === null) return
        const elapsed = performance.now() - pending.current
        pending.current = null
        if (elapsed < 230 && !document.hidden) play(ctx, 'land')
      }
      audio.current = acquireAudio(update) ?? null
      if (!audio.current) return
      stateListener.current = update
      update()
    }
    return audio.current
  }

  useEffect(() => {
    if (muted || !window.AudioContext) return
    function unlock() {
      const ctx = prepare()
      if (ctx && ctx.state !== 'running') void ctx.resume().catch(() => {})
    }
    // The keychain warms the shared context asynchronously on first touch.
    // Opening another output synchronously on scroll can block the first swipe.
    const events = ['pointerup', 'keydown', 'touchend', 'click']
    events.forEach((event) => window.addEventListener(event, unlock, true))
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) unlock()
    })
    const section = document.getElementById('projects')
    if (section) observer.observe(section)
    return () => {
      observer.disconnect()
      for (const event of events) window.removeEventListener(event, unlock, true)
      if (stateListener.current) releaseAudio(stateListener.current)
      stateListener.current = null
      audioHint.current?.removeAttribute('data-blocked')
      audio.current = null
      folderMix.current = null
      noise.current.clear()
      pending.current = null
      nextHover.current = 0
    }
  }, [muted])

  function sound(action: FolderAction) {
    if (muted || document.hidden) return
    if (action === 'hoverCard' && performance.now() < nextHover.current) return
    if (action === 'slide') {
      if (performance.now() < nextSlide.current) return
      nextSlide.current = performance.now() + 70
    }
    const ctx = prepare()
    if (!ctx) return
    if (ctx.state !== 'running') {
      if (action === 'land') pending.current = performance.now()
      if (action === 'land' || action === 'hoverCard' || action === 'slide') return
      void ctx.resume().catch(() => {})
    }
    play(ctx, action)
  }

  function rustle(
    ctx: AudioContext,
    output: AudioNode,
    start: number,
    duration: number,
    from: number,
    to: number,
    level: number,
  ) {
    // Reuse the noise envelope for repeated cards. Each tap still has its own filter.
    const length = Math.ceil(duration * ctx.sampleRate)
    let buffer = noise.current.get(length)
    if (!buffer) {
      buffer = ctx.createBuffer(1, length, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / length) ** 2
      }
      if (noise.current.size < 16) noise.current.set(length, buffer)
    }
    const paper = ctx.createBufferSource()
    paper.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(from, start)
    filter.frequency.exponentialRampToValueAtTime(to, start + duration)
    const brush = ctx.createGain()
    brush.gain.value = level
    paper.connect(filter).connect(brush).connect(output)
    paper.start(start)
  }

  function playFolder(opening: boolean, count: number, stagger: number, duration: number) {
    if (muted || document.hidden) return
    const ctx = prepare()
    if (!ctx) return
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
    const now = ctx.currentTime
    // Fade the entire previous gesture, including any taps scheduled for later.
    const previous = folderMix.current?.gain
    if (previous) {
      previous.setValueAtTime(previous.value, now)
      previous.linearRampToValueAtTime(0, now + 0.04)
    }
    const mix = ctx.createGain()
    mix.gain.setValueAtTime(1, now)
    mix.connect(ctx.destination)
    folderMix.current = mix
    const spread = (count - 1) * stagger
    nextHover.current = performance.now() + 1000 * (duration + spread)

    // The flap releases first on opening and catches the last card on return.
    const tapAt = opening ? now + 0.01 : now + spread + duration * 0.86
    const tap = ctx.createOscillator()
    const gain = ctx.createGain()
    tap.frequency.setValueAtTime(opening ? 390 : 285, tapAt)
    tap.frequency.exponentialRampToValueAtTime(opening ? 265 : 158, tapAt + 0.075)
    gain.gain.setValueAtTime(0, tapAt)
    gain.gain.linearRampToValueAtTime(opening ? 0.046 : 0.075, tapAt + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, tapAt + 0.18)
    tap.connect(gain).connect(mix)
    tap.start(tapAt)
    tap.stop(tapAt + 0.19)

    const from = opening ? 780 : 2100
    const to = opening ? 2300 : 560
    rustle(ctx, mix, now, duration + spread, from, to, 0.047)
    const level = 0.068 / Math.sqrt(Math.min(count, 4))
    for (let i = 0; i < count; i++) {
      const pitch = opening ? i : count - 1 - i
      const start = now + duration * (opening ? 0.06 : 0.46) + i * stagger
      rustle(ctx, mix, start, 0.104, 1250 + pitch * 115, to, level)
    }
  }

  function play(ctx: AudioContext, action: FolderAction) {
    const slide = action === 'slide'
    const hover = action === 'hoverCard'
    nextHover.current = performance.now() + (hover ? 115 : 280)
    const now = ctx.currentTime
    const duration = slide
      ? 0.126
      : hover
        ? 0.095
        : action === 'turn'
          ? 0.19
          : action === 'land'
            ? 0.135
            : 0.11
    rustle(
      ctx,
      ctx.destination,
      now,
      duration,
      slide ? 1800 : hover ? 1150 : 2400,
      hover ? 2600 : 650,
      slide ? 0.061 : action === 'land' ? 0.11 : hover ? 0.032 : 0.085,
    )
    if (action === 'slide') return
    if (action === 'land') {
      // A soft low knock and a quieter, short-lived upper resonance.
      const start = now + 0.025
      for (const [pitch, level, decay] of [
        [320, 0.14, 0.23],
        [740, 0.039, 0.14],
      ]) {
        const tone = ctx.createOscillator()
        const envelope = ctx.createGain()
        tone.frequency.setValueAtTime(pitch, start)
        tone.frequency.exponentialRampToValueAtTime(pitch * 0.69, start + 0.065)
        envelope.gain.setValueAtTime(0, start)
        envelope.gain.linearRampToValueAtTime(level, start + 0.009)
        envelope.gain.exponentialRampToValueAtTime(0.0001, start + decay)
        tone.connect(envelope).connect(ctx.destination)
        tone.start(start)
        tone.stop(start + decay + 0.005)
      }
      return
    }
    const start = now + (action === 'turn' ? 0.16 : 0.015)
    const pitch = { turn: 390, open: 610, close: 290, hoverCard: 523 }[action]
    const tap = ctx.createOscillator()
    const gain = ctx.createGain()
    tap.frequency.setValueAtTime(pitch, start)
    tap.frequency.exponentialRampToValueAtTime(pitch * (hover ? 1.12 : 0.48), start + 0.055)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(hover ? 0.021 : 0.063, start + (hover ? 0.012 : 0.003))
    const end = start + 0.095
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    tap.connect(gain).connect(ctx.destination)
    tap.start(start)
    tap.stop(end + 0.005)
  }
  return { sound, playFolder, audioHint }
}
