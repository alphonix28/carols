// Calendar steps for charts. Plain ISO strings in UTC so the server and the
// browser always land on the same day.

const DAY = 86_400_000

function toIso(time: number): string {
  return new Date(time).toISOString().slice(0, 10)
}

/** First day of each of the `count` months ending with `month`, oldest first. */
export function monthsEnding(month: string, count: number): string[] {
  const [year, monthIndex] = month.split("-").map(Number)
  return Array.from({ length: count }, (_, i) => toIso(Date.UTC(year, monthIndex - 1 - (count - 1 - i), 1)))
}

/** Start of each of the `count` seven-day windows ending on `today`, oldest first. */
export function weeksEnding(today: string, count: number): string[] {
  const end = Date.parse(`${today}T00:00:00Z`)
  return Array.from({ length: count }, (_, i) => toIso(end - (count - i) * 7 * DAY + DAY))
}

/** True when `iso` falls inside the seven days that start on `weekStart`. */
export function inWeek(iso: string, weekStart: string): boolean {
  const start = Date.parse(`${weekStart}T00:00:00Z`)
  const time = Date.parse(`${iso}T00:00:00Z`)
  return time >= start && time < start + 7 * DAY
}
