// Figures behind the reports page and its CSV downloads. Both read from here so
// a downloaded file always matches what the screen showed.

import { formatMonth, formatRate } from "@/lib/format"
import { MRI_BAND, MRI_DUE_DAY, MRI_RATE } from "@/lib/tax"
import { TODAY, monthlyTotals } from "@/lib/sample-analytics"
import type { UnitStatus } from "@/lib/types"
import { allocationCandidates, daysBetween, findProperty, units } from "@/lib/units"

export const reportKinds = ["tax", "collections", "vacancies"] as const
export type ReportKind = (typeof reportKinds)[number]

export function parseReportKind(value: string | string[] | undefined): ReportKind {
  return reportKinds.find((kind) => kind === value) ?? "tax"
}

export const reportTitles: Record<ReportKind, string> = {
  tax: "Rental income tax",
  collections: "Collections",
  vacancies: "Vacancies",
}

// Collections

export type MonthCollection = {
  /** First day of the month. */
  month: string
  expected: number
  collected: number
  occupiedUnits: number
  totalUnits: number
}

/** Every property added together, oldest month first. */
export function monthlyCollections(): MonthCollection[] {
  const byMonth = new Map<string, MonthCollection>()
  for (const row of monthlyTotals) {
    const entry = byMonth.get(row.month) ?? { month: row.month, expected: 0, collected: 0, occupiedUnits: 0, totalUnits: 0 }
    entry.expected += row.expected
    entry.collected += row.collected
    entry.occupiedUnits += row.occupiedUnits
    entry.totalUnits += row.totalUnits
    byMonth.set(row.month, entry)
  }
  return [...byMonth.values()].sort((a, b) => a.month.localeCompare(b.month))
}

export function collectionRate(row: Pick<MonthCollection, "expected" | "collected">): number {
  return row.expected ? row.collected / row.expected : 0
}

/** True for the month that is still running, whose figures will still change. */
export function isCurrentMonth(month: string, today = TODAY): boolean {
  return month.slice(0, 7) === today.slice(0, 7)
}

// Rental income tax

export type TaxMonth = {
  month: string
  /** Gross residential rent received in the month. */
  received: number
  mri: number
  /** Last day to file and pay on iTax. */
  dueBy: string
}

function dueDateFor(month: string): string {
  const d = new Date(`${month}T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + 1, MRI_DUE_DAY)
  return d.toISOString().slice(0, 10)
}

export type TaxReport = {
  year: string
  /** Newest first. */
  months: TaxMonth[]
  receivedThisYear: number
  mriThisYear: number
  insideBand: "below" | "inside" | "above"
}

// KRA works in calendar years, so the report only covers this year's months.
export function rentalIncomeTax(today = TODAY): TaxReport {
  const year = today.slice(0, 4)
  const months = monthlyCollections()
    .filter((row) => row.month.startsWith(year))
    .map((row) => ({
      month: row.month,
      received: row.collected,
      mri: Math.round(row.collected * MRI_RATE),
      dueBy: dueDateFor(row.month),
    }))
    .reverse()
  const receivedThisYear = months.reduce((sum, m) => sum + m.received, 0)
  return {
    year,
    months,
    receivedThisYear,
    mriThisYear: months.reduce((sum, m) => sum + m.mri, 0),
    insideBand: receivedThisYear < MRI_BAND.min ? "below" : receivedThisYear > MRI_BAND.max ? "above" : "inside",
  }
}

// Vacancies

export type VacancyRow = {
  unitCode: string
  propertyName: string
  status: Extract<UnitStatus, "vacant" | "notice" | "maintenance">
  /** Empty since, or the day the tenant leaves for units on notice. */
  date: string
  /** Days empty so far, or days until the unit falls empty. */
  days: number
  rent: number
  /** Rent not coming in since the unit fell empty, worked out per day. Zero for units still let. */
  rentLost: number
  approved: number
  waiting: number
}

export function vacancyReport(today = TODAY): VacancyRow[] {
  return units
    .flatMap((unit): VacancyRow[] => {
      if (unit.status !== "vacant" && unit.status !== "notice" && unit.status !== "maintenance") return []
      const emptySince = unit.vacantSince ?? today
      const leaving = unit.moveOutDate ?? today
      const date = unit.status === "notice" ? leaving : emptySince
      const days = unit.status === "notice" ? daysBetween(today, leaving) : daysBetween(emptySince, today)
      const { approved, waitingCount } = allocationCandidates(unit)
      return [
        {
          unitCode: unit.unitCode,
          propertyName: findProperty(unit.propertyId)?.name ?? "",
          status: unit.status,
          date,
          days: Math.max(0, days),
          rent: unit.rent,
          rentLost: unit.status === "notice" ? 0 : Math.round((unit.rent * 12 * Math.max(0, days)) / 365),
          approved: approved.length,
          waiting: waitingCount,
        },
      ]
    })
    .sort((a, b) => b.rentLost - a.rentLost || a.days - b.days)
}

export type OccupancySummary = { let: number; total: number; averageRate: number }

export function occupancySummary(): OccupancySummary {
  const letNow = units.filter((u) => u.status === "occupied" || u.status === "notice").length
  const history = monthlyCollections()
  const averageRate =
    history.reduce((sum, row) => sum + row.occupiedUnits / row.totalUnits, 0) / Math.max(1, history.length)
  return { let: letNow, total: units.length, averageRate }
}

// CSV

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function toCsv(rows: (string | number)[][]): string {
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n"
}

// Plain numbers without "KES" or commas so the file opens cleanly in Excel or Google Sheets.
export function reportCsv(kind: ReportKind, today = TODAY): string {
  if (kind === "tax") {
    const report = rentalIncomeTax(today)
    return toCsv([
      ["Month", "Rent received (KES)", `MRI at ${formatRate(MRI_RATE)} (KES)`, "File on iTax by"],
      ...report.months.map((m) => [formatMonth(m.month), m.received, m.mri, m.dueBy]),
      [`Total ${report.year}`, report.receivedThisYear, report.mriThisYear, ""],
    ])
  }
  if (kind === "collections") {
    return toCsv([
      ["Month", "Expected (KES)", "Collected (KES)", "Short (KES)", "Collected (%)", "Units let", "Units"],
      ...monthlyCollections().map((m) => [
        formatMonth(m.month),
        m.expected,
        m.collected,
        m.expected - m.collected,
        Math.round(collectionRate(m) * 100),
        m.occupiedUnits,
        m.totalUnits,
      ]),
    ])
  }
  return toCsv([
    ["Unit", "Property", "State", "Since or until", "Days", "Rent a month (KES)", "Rent lost so far (KES)", "Approved applicants", "Applications waiting"],
    ...vacancyReport(today).map((v) => [
      v.unitCode,
      v.propertyName,
      v.status === "notice" ? "Moving out" : v.status === "vacant" ? "Vacant" : "Being repaired",
      v.date,
      v.days,
      v.rent,
      v.rentLost,
      v.approved,
      v.waiting,
    ]),
  ])
}

export function reportFileName(kind: ReportKind, today = TODAY): string {
  const names: Record<ReportKind, string> = {
    tax: `rental-income-tax-${today.slice(0, 4)}`,
    collections: `collections-to-${today.slice(0, 7)}`,
    vacancies: `vacancies-${today}`,
  }
  return `${names[kind]}.csv`
}
