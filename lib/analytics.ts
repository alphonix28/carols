// Turns ledger rows into the numbers the dashboard shows. Every figure on the
// page comes from here for one scope, so the hero, the tiles and the charts agree.

import { filterRentRoll, summarizeRentRoll } from "@/lib/rent"
import {
  TODAY,
  monthlyTotals,
  payments,
  type LedgerPayment,
  type PaymentMethod,
} from "@/lib/sample-analytics"
import { filterApplications } from "@/lib/applications"
import { filterRequests } from "@/lib/maintenance"
import { applications, maintenanceRequests, properties, rentRoll } from "@/lib/sample-data"
import type { Application, MaintenanceRequest, RentRollRow } from "@/lib/types"

// The dashboard card stays short; the full lists are one tap away.
const ATTENTION_LIMIT = 5

export const ALL_PROPERTIES = "all"

export type ScopeOption = { value: string; label: string; units: number }

export type PacePoint = { day: number; thisMonth: number | null; lastMonth: number }
export type TrendPoint = { month: string; collected: number; notCollected: number; rate: number }
export type MethodShare = { method: PaymentMethod; label: string; amount: number; count: number; share: number }
export type AgingBucket = { label: string; amount: number; tenants: number }
export type PropertyPerformance = {
  id: string
  name: string
  collected: number
  expected: number
  occupied: number
  units: number
}

export type Kpi = {
  label: string
  value: number
  previous: number
  format: "percent" | "money"
  /** Whether a higher number is good news. */
  higherIsBetter: boolean
  trend: number[]
  comparison: string
}

export type DashboardData = {
  scopeLabel: string
  monthLabel: string
  lastMonthLabel: string
  dayOfMonth: number
  daysInMonth: number
  expected: number
  collected: number
  outstanding: number
  collectedByThisDayLastMonth: number
  lastMonthExpected: number
  pace: PacePoint[]
  kpis: Kpi[]
  trend: TrendPoint[]
  methods: MethodShare[]
  aging: AgingBucket[]
  properties: PropertyPerformance[]
  owing: RentRollRow[]
  owingCount: number
  /** The most urgent few; the counts say how many there are in all. */
  requests: MaintenanceRequest[]
  requestCount: number
  applications: Application[]
  applicationCount: number
}

export const methodLabels: Record<PaymentMethod, string> = {
  mpesa_prompt: "M-Pesa prompt",
  paybill: "Paybill",
  bank: "Bank",
  cash: "Cash",
}

// Fixed order so a method keeps its colour whatever the filter shows.
export const methodOrder: PaymentMethod[] = ["mpesa_prompt", "paybill", "bank", "cash"]

const monthShort = new Intl.DateTimeFormat("en-KE", { month: "short", timeZone: "UTC" })
const monthLong = new Intl.DateTimeFormat("en-KE", { month: "long", year: "numeric", timeZone: "UTC" })
const monthOnly = new Intl.DateTimeFormat("en-KE", { month: "long", timeZone: "UTC" })

const day = (iso: string) => Number(iso.slice(8, 10))
const monthKey = (iso: string) => `${iso.slice(0, 7)}-01`

function daysIn(monthIso: string) {
  const d = new Date(monthIso)
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
}

function previousMonth(monthIso: string) {
  const d = new Date(monthIso)
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)).toISOString().slice(0, 10)
}

const propertyNameById = new Map(properties.map((p) => [p.id, p.name]))
const propertyIdByUnit = new Map(
  rentRoll.map((row) => [row.unitCode, properties.find((p) => p.name === row.propertyName)?.id])
)

export function scopeOptions(): ScopeOption[] {
  const units = properties.reduce((sum, p) => sum + p.units, 0)
  return [
    { value: ALL_PROPERTIES, label: "All properties", units },
    ...properties.map((p) => ({ value: p.id, label: p.name, units: p.units })),
  ]
}

export function parseScope(value: string | string[] | undefined): string {
  return typeof value === "string" && propertyNameById.has(value) ? value : ALL_PROPERTIES
}

function cumulativeByDay(list: LedgerPayment[], lastDay: number) {
  const perDay = new Array<number>(lastDay + 1).fill(0)
  for (const p of list) if (day(p.paidOn) <= lastDay) perDay[day(p.paidOn)] += p.amount
  let running = 0
  return perDay.map((amount) => (running += amount))
}

/** Share of let units whose rent was paid in full by the 5th. */
function paidOnTimeRate(monthIso: string, rows: RentRollRow[], monthPayments: LedgerPayment[]) {
  const letUnits = rows.filter((r) => r.status !== "vacant")
  if (letUnits.length === 0) return 0
  const byFifth = new Map<string, number>()
  for (const p of monthPayments) {
    if (monthKey(p.paidOn) === monthIso && day(p.paidOn) <= 5) {
      byFifth.set(p.unitCode, (byFifth.get(p.unitCode) ?? 0) + p.amount)
    }
  }
  const onTime = letUnits.filter((r) => (byFifth.get(r.unitCode) ?? 0) >= r.due).length
  return onTime / letUnits.length
}

export function getDashboardData(scope: string): DashboardData {
  const inScope = (propertyId: string | undefined) => scope === ALL_PROPERTIES || propertyId === scope

  const currentMonth = monthKey(TODAY)
  const lastMonth = previousMonth(currentMonth)
  const today = day(TODAY)

  const rows = rentRoll.filter((r) => inScope(propertyIdByUnit.get(r.unitCode)))
  const summary = summarizeRentRoll(rows)
  const scopedPayments = payments.filter((p) => inScope(p.propertyId))
  const thisMonthPayments = scopedPayments.filter((p) => monthKey(p.paidOn) === currentMonth)
  const lastMonthPayments = scopedPayments.filter((p) => monthKey(p.paidOn) === lastMonth)

  // Months, summed across the properties in scope.
  const byMonth = new Map<string, { expected: number; collected: number; occupied: number; units: number }>()
  for (const m of monthlyTotals) {
    if (!inScope(m.propertyId)) continue
    const acc = byMonth.get(m.month) ?? { expected: 0, collected: 0, occupied: 0, units: 0 }
    acc.expected += m.expected
    acc.collected += m.collected
    acc.occupied += m.occupiedUnits
    acc.units += m.totalUnits
    byMonth.set(m.month, acc)
  }
  const monthsSorted = [...byMonth.keys()].sort()
  const series = monthsSorted.map((m) => ({ month: m, ...byMonth.get(m)! }))
  const last = byMonth.get(lastMonth) ?? { expected: 0, collected: 0, occupied: 0, units: 0 }

  // Pace: running total by day, this month against last month.
  const longest = Math.max(daysIn(currentMonth), daysIn(lastMonth))
  const thisRun = cumulativeByDay(thisMonthPayments, today)
  const lastRun = cumulativeByDay(lastMonthPayments, daysIn(lastMonth))
  const pace: PacePoint[] = Array.from({ length: longest }, (_, i) => {
    const d = i + 1
    return {
      day: d,
      thisMonth: d <= today ? thisRun[d] : null,
      lastMonth: lastRun[Math.min(d, lastRun.length - 1)],
    }
  })
  const collectedByThisDayLastMonth = lastRun[Math.min(today, lastRun.length - 1)]

  const rate = (s: { expected: number; collected: number }) => (s.expected ? s.collected / s.expected : 0)
  const lastMonthName = monthOnly.format(new Date(lastMonth))

  const kpis: Kpi[] = [
    {
      label: "Collection rate",
      value: rate(summary),
      previous: last.expected ? collectedByThisDayLastMonth / last.expected : 0,
      format: "percent",
      higherIsBetter: true,
      trend: series.map(rate),
      comparison: `${lastMonthName} by day ${today}`,
    },
    {
      label: "Rent still owed",
      value: summary.outstanding,
      previous: last.expected - collectedByThisDayLastMonth,
      format: "money",
      higherIsBetter: false,
      trend: series.map((s) => s.expected - s.collected),
      comparison: `${lastMonthName} by day ${today}`,
    },
    {
      label: "Paid by the 5th",
      value: paidOnTimeRate(currentMonth, rows, thisMonthPayments),
      previous: paidOnTimeRate(lastMonth, rows, lastMonthPayments),
      format: "percent",
      higherIsBetter: true,
      trend: [],
      comparison: lastMonthName,
    },
    {
      label: "Occupancy",
      value: summary.totalUnits ? summary.occupiedUnits / summary.totalUnits : 0,
      previous: last.units ? last.occupied / last.units : 0,
      format: "percent",
      higherIsBetter: true,
      trend: series.map((s) => (s.units ? s.occupied / s.units : 0)),
      comparison: lastMonthName,
    },
  ]

  const trend: TrendPoint[] = series.map((s) => ({
    month: monthShort.format(new Date(s.month)),
    collected: s.collected,
    notCollected: Math.max(0, s.expected - s.collected),
    rate: rate(s),
  }))

  const methodTotal = thisMonthPayments.reduce((sum, p) => sum + p.amount, 0)
  const methods: MethodShare[] = methodOrder.map((method) => {
    const list = thisMonthPayments.filter((p) => p.method === method)
    const amount = list.reduce((sum, p) => sum + p.amount, 0)
    return {
      method,
      label: methodLabels[method],
      amount,
      count: list.length,
      share: methodTotal ? amount / methodTotal : 0,
    }
  })

  const owingRows = filterRentRoll(rows, "owing")
  const buckets: [string, number, number][] = [
    ["1 to 30 days", 1, 30],
    ["31 to 60 days", 31, 60],
    ["61 to 90 days", 61, 90],
    ["Over 90 days", 91, Infinity],
  ]
  const aging: AgingBucket[] = buckets.map(([label, from, to]) => {
    const inBucket = owingRows.filter((r) => r.daysLate >= from && r.daysLate <= to)
    return { label, amount: inBucket.reduce((sum, r) => sum + r.due - r.paid, 0), tenants: inBucket.length }
  })

  const propertyRows: PropertyPerformance[] = properties
    .filter((p) => inScope(p.id))
    .map((p) => {
      const pRows = rentRoll.filter((r) => propertyIdByUnit.get(r.unitCode) === p.id)
      const s = summarizeRentRoll(pRows)
      return { id: p.id, name: p.name, collected: s.collected, expected: s.expected, occupied: s.occupiedUnits, units: s.totalUnits }
    })

  const unitInScope = (unitCode: string) => inScope(propertyIdByUnit.get(unitCode))
  const openRequests = filterRequests(maintenanceRequests, "open").filter((r) => unitInScope(r.unitCode))
  const openApplications = filterApplications(applications, "open").filter((a) => unitInScope(a.unitCode))

  return {
    scopeLabel: scope === ALL_PROPERTIES ? "All properties" : (propertyNameById.get(scope) ?? ""),
    monthLabel: monthLong.format(new Date(currentMonth)),
    lastMonthLabel: lastMonthName,
    dayOfMonth: today,
    daysInMonth: daysIn(currentMonth),
    expected: summary.expected,
    collected: summary.collected,
    outstanding: summary.outstanding,
    collectedByThisDayLastMonth,
    lastMonthExpected: last.expected,
    pace,
    kpis,
    trend,
    methods,
    aging,
    properties: propertyRows,
    owing: owingRows.slice(0, 5),
    owingCount: owingRows.length,
    requests: openRequests.slice(0, ATTENTION_LIMIT),
    requestCount: openRequests.length,
    applications: openApplications.slice(0, ATTENTION_LIMIT),
    applicationCount: openApplications.length,
  }
}
