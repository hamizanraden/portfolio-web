// Sample existing animation callbacks instead of running a permanent FPS monitor.
// Use two thresholds to avoid switching modes on an isolated long frame.
export function frameBudget() {
  let previous = 0,
    elapsed = 0,
    frames = 0
  let limited = false
  return (now: number) => {
    const dt = now - previous
    previous = now
    if (dt > 150) {
      elapsed = frames = 0
    } else if (dt > 0) {
      elapsed += dt
      if (++frames >= 24) {
        const average = elapsed / frames
        if (average > 23) limited = true
        else if (average < 19) limited = false
        elapsed = frames = 0
      }
    }
    return limited
  }
}
