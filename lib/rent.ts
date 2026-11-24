import type { RentRollRow, RentStatus } from "@/lib/types"

export type RentSummary = {
  expected: number
  collected: number
  outstanding: number
  occupiedUnits: number
  totalUnits: number
  counts: Record<RentStatus, number>
}

export function summarizeRentRoll(rows: RentRollRow[]): RentSummary {
  const counts: Record<RentStatus, number> = {
    paid: 0,
    partial: 0,
    unpaid: 0,
    overdue: 0,
    vacant: 0,
  }
  let expected = 0
  let collected = 0
  for (const row of rows) {
    counts[row.status]++
    expected += row.due
    collected += row.paid
  }
  return {
    expected,
    collected,
    outstanding: expected - collected,
    occupiedUnits: rows.length - counts.vacant,
    totalUnits: rows.length,
    counts,
  }
}

export const rentFilters = ["all", "owing", "paid", "vacant"] as const
export type RentFilter = (typeof rentFilters)[number]

export function parseRentFilter(value: string | string[] | undefined): RentFilter {
  return rentFilters.find((f) => f === value) ?? "all"
}

const owing: RentStatus[] = ["overdue", "unpaid", "partial"]

export function filterRentRoll(rows: RentRollRow[], filter: RentFilter): RentRollRow[] {
  const matching = rows.filter((row) => {
    if (filter === "owing") return owing.includes(row.status)
    if (filter === "paid") return row.status === "paid"
    if (filter === "vacant") return row.status === "vacant"
    return true
  })
  // Whoever owes the longest goes first: that is who the landlord chases.
  return matching.sort((a, b) => b.daysLate - a.daysLate || (b.due - b.paid) - (a.due - a.paid))
}

export function countForFilter(rows: RentRollRow[], filter: RentFilter): number {
  return filterRentRoll(rows, filter).length
}

export const rentStatusLabels: Record<RentStatus, string> = {
  paid: "Paid",
  partial: "Partly paid",
  unpaid: "Not paid",
  overdue: "Overdue",
  vacant: "Vacant",
}
