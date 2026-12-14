import { formatDuration } from './format'

/** A tile's change against the previous period. */
export type Delta = {
  text: string
  direction: 'up' | 'down' | 'flat'
  /** Whether the change is good news. Neutral when it is neither (more issues logged) or nothing changed. */
  tone: 'good' | 'bad' | 'neutral'
}

const sign = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '')

/** `change` is already rounded to what the text shows, so "0%" always reads as no change. */
function makeDelta(change: number, text: string, upIsGood?: boolean): Delta {
  const direction = change === 0 ? 'flat' : change > 0 ? 'up' : 'down'
  if (direction === 'flat') return { text: 'No change', direction, tone: 'neutral' }
  const tone = upIsGood === undefined ? 'neutral' : (direction === 'up') === upIsGood ? 'good' : 'bad'
  return { text, direction, tone }
}

export function countDelta(current: number, previous: number, upIsGood?: boolean): Delta | null {
  if (previous === 0) return null
  const percent = Math.round(((current - previous) / previous) * 100)
  return makeDelta(percent, `${sign(percent)}${Math.abs(percent)}%`, upIsGood)
}

export function rateDelta(current: number | null, previous: number | null): Delta | null {
  if (current == null || previous == null) return null
  const points = Math.round((current - previous) * 100)
  return makeDelta(points, `${sign(points)}${Math.abs(points)} pts`, true)
}

export function durationDelta(currentHours: number | null, previousHours: number | null): Delta | null {
  if (currentHours == null || previousHours == null) return null
  const hours = Math.round((currentHours - previousHours) * 10) / 10
  return makeDelta(hours, `${sign(hours)}${formatDuration(Math.abs(hours))}`, false)
}
