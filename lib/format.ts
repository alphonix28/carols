// One place for money, date and phone formatting so every screen reads the same.

const kes = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 0 })

/** Whole shillings, e.g. 25000 -> "KES 25,000". */
export function formatKES(amount: number): string {
  return `KES ${kes.format(amount)}`
}

/** Shorter form for tight spaces, e.g. 412000 -> "412k". */
export function formatKESCompact(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) return `${(amount / 1_000_000).toFixed(1)}M`
  if (Math.abs(amount) >= 1_000) return `${Math.round(amount / 1_000)}k`
  return kes.format(amount)
}

const shortDate = new Intl.DateTimeFormat("en-KE", {
  day: "numeric",
  month: "short",
  timeZone: "Africa/Nairobi",
})

const longDate = new Intl.DateTimeFormat("en-KE", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Nairobi",
})

const monthYear = new Intl.DateTimeFormat("en-KE", {
  month: "long",
  year: "numeric",
  timeZone: "Africa/Nairobi",
})

export function formatDate(iso: string, style: "short" | "long" = "short"): string {
  return (style === "short" ? shortDate : longDate).format(new Date(iso))
}

export function formatMonth(iso: string): string {
  return monthYear.format(new Date(iso))
}

const monthShort = new Intl.DateTimeFormat("en-KE", { month: "short", year: "numeric", timeZone: "Africa/Nairobi" })

/** "Nov 2026", for narrow table columns. */
export function formatMonthShort(iso: string): string {
  return monthShort.format(new Date(iso))
}

const monthAbbr = new Intl.DateTimeFormat("en-KE", { month: "short", timeZone: "Africa/Nairobi" })

/** "Nov", for chart axes where the year is in the caption. */
export function formatMonthAbbr(iso: string): string {
  return monthAbbr.format(new Date(iso))
}

const monthOnly = new Intl.DateTimeFormat("en-KE", { month: "long", timeZone: "Africa/Nairobi" })

/** "November", for sentences where the year is obvious. */
export function monthName(iso: string): string {
  return monthOnly.format(new Date(iso))
}

/**
 * Digits without the country code or leading zero. People mix the two (+254 0712...,
 * 00254 712...), and no Kenyan mobile number starts with 0 or 254 after them.
 */
export function localPhoneDigits(raw: string): string {
  return raw.replace(/\D/g, "").replace(/^0*(?:254)?0*/, "")
}

/** The 9 digits after +254, or null if this is not a Kenyan mobile number. */
function kenyanLocalDigits(raw: string): string | null {
  const local = localPhoneDigits(raw)
  return /^[17]\d{8}$/.test(local) ? local : null
}

/** E.164 without the plus, the form M-Pesa and Paystack expect: 254712345678. */
export function normalizePhone(raw: string): string | null {
  const local = kenyanLocalDigits(raw)
  return local ? `254${local}` : null
}

/** Accepts 0712345678, 712345678, +254 0712 345 678, 00254712345678 and returns +254 712 345 678. */
export function formatPhone(raw: string): string {
  const local = kenyanLocalDigits(raw)
  if (!local) return raw
  return `+254 ${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`
}

/** Accepts "25000", "25,000" or "KES 25,000". */
export function parseAmount(raw: string): number | null {
  const digits = raw.replace(/[^\d]/g, "")
  return digits ? Number(digits) : null
}

/** "tel:" links need E.164 without spaces. */
export function phoneHref(raw: string): string {
  return `tel:${formatPhone(raw).replace(/\s/g, "")}`
}

const oneDecimal = new Intl.NumberFormat("en-KE", { maximumFractionDigits: 1 })

/** Tax and fee rates keep their decimal: 0.075 -> "7.5%". */
export function formatRate(ratio: number): string {
  return `${oneDecimal.format(ratio * 100)}%`
}

/** 0.704 -> "70%". */
export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`
}

/** Whole shillings without the currency, for layouts that set "KES" apart. */
export function formatAmount(amount: number): string {
  return kes.format(amount)
}

/** Opens the phone's SMS app addressed to this number. */
export function smsHref(raw: string): string {
  return `sms:${formatPhone(raw).replace(/\s/g, "")}`
}
