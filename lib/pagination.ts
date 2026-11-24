// Page numbers live in the URL (?page=2) like the filters do, so a page can be
// reloaded or shared and works before any JavaScript arrives.

/** Small enough to load quickly on a slow phone, big enough to scan a block at once. */
export const DEFAULT_PAGE_SIZE = 20

export type Page<T> = {
  items: T[]
  /** 1-based, already clamped to the pages that exist. */
  page: number
  pageCount: number
  total: number
  /** 1-based position of the first and last item shown, for "21 to 40 of 54". */
  from: number
  to: number
}

export function parsePage(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value
  const page = Number.parseInt(raw ?? "", 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

// An old link can point past the end once items are removed, so clamp rather
// than show an empty page.
export function paginate<T>(list: T[], requested: number, pageSize = DEFAULT_PAGE_SIZE): Page<T> {
  const total = list.length
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const page = Math.min(Math.max(1, requested), pageCount)
  const start = (page - 1) * pageSize
  const items = list.slice(start, start + pageSize)
  return {
    items,
    page,
    pageCount,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + items.length,
  }
}

/**
 * Page numbers to show, with "gap" where pages are skipped: always the first and
 * last, plus the pages either side of the current one. Keeps the bar short
 * enough for a 360px screen however many pages there are.
 */
export function pageWindow(page: number, pageCount: number): (number | "gap")[] {
  const keep = new Set([1, pageCount, page - 1, page, page + 1])
  const pages = [...keep].filter((p) => p >= 1 && p <= pageCount).sort((a, b) => a - b)

  const result: (number | "gap")[] = []
  pages.forEach((p, i) => {
    const previous = pages[i - 1]
    if (previous !== undefined && p - previous === 2) result.push(previous + 1)
    else if (previous !== undefined && p - previous > 2) result.push("gap")
    result.push(p)
  })
  return result
}

/** Adds or replaces ?page= on a list URL, dropping it for page 1 so links stay clean. */
export function withPage(href: string, page: number): string {
  const [path, search = ""] = href.split("?")
  const params = new URLSearchParams(search)
  if (page > 1) params.set("page", String(page))
  else params.delete("page")
  const query = params.toString()
  return query ? `${path}?${query}` : path
}
