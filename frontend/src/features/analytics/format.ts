/** "3.8 h" under 48 hours, "2.1 d" above; "—" when there is no value. */
export function formatDuration(hours: number | null | undefined): string {
  if (hours === null || hours === undefined) return '—'
  if (hours < 0.05) return '< 0.1 h'
  return hours < 48 ? `${hours.toFixed(1)} h` : `${(hours / 24).toFixed(1)} d`
}

export function formatPercent(rate: number | null | undefined): string {
  return rate === null || rate === undefined ? '—' : `${Math.round(rate * 100)}%`
}

/** "Nov 15" in the user's locale. Dates from the API are calendar days ("2026-11-15"). */
export function formatDay(date: string, withWeekday = false): string {
  const [y = 1970, m = 1, d = 1] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(withWeekday ? { weekday: 'short' } : {}),
  })
}
