// Sorting, filtering and totals for repairs, shared by the maintenance page and
// anywhere else that lists repairs.

import type { MaintenanceCategory, MaintenancePriority, MaintenanceRequest, MaintenanceStatus } from "@/lib/types"
import { daysBetween, findProperty, findUnit } from "@/lib/units"

export const maintenanceCategoryLabels: Record<MaintenanceCategory, string> = {
  plumbing: "Plumbing",
  electrical: "Electrical",
  water: "Water supply",
  doors_locks: "Doors, windows and locks",
  painting: "Painting",
  other: "Other",
}

export const maintenanceFilters = ["open", "new", "scheduled", "in_progress", "completed", "all"] as const
export type MaintenanceFilter = (typeof maintenanceFilters)[number]

export function parseMaintenanceFilter(value: string | string[] | undefined): MaintenanceFilter {
  return maintenanceFilters.find((f) => f === value) ?? "open"
}

export function isOpenRequest(request: Pick<MaintenanceRequest, "status">): boolean {
  return request.status !== "completed"
}

const priorityRank: Record<MaintenancePriority, number> = { emergency: 0, high: 1, normal: 2 }

function matches(request: MaintenanceRequest, filter: MaintenanceFilter): boolean {
  if (filter === "all") return true
  if (filter === "open") return isOpenRequest(request)
  return request.status === (filter satisfies MaintenanceStatus)
}

export function filterRequests(list: MaintenanceRequest[], filter: MaintenanceFilter): MaintenanceRequest[] {
  return list.filter((request) => matches(request, filter)).sort((a, b) => {
    const aOpen = isOpenRequest(a)
    const bOpen = isOpenRequest(b)
    if (aOpen !== bOpen) return aOpen ? -1 : 1
    // Open jobs: the most urgent first, then whoever has waited longest.
    if (aOpen) return priorityRank[a.priority] - priorityRank[b.priority] || a.reportedAt.localeCompare(b.reportedAt)
    // Fixed jobs: the latest first, as a record of what was done.
    return (b.completedAt ?? "").localeCompare(a.completedAt ?? "")
  })
}

export function countForMaintenanceFilter(list: MaintenanceRequest[], filter: MaintenanceFilter): number {
  return list.filter((request) => matches(request, filter)).length
}

/** Days since it was reported, for open jobs. */
export function daysWaiting(request: Pick<MaintenanceRequest, "reportedAt">, today: string): number {
  return Math.max(0, daysBetween(request.reportedAt, today))
}

export type MaintenanceSummary = {
  open: number
  emergencies: number
  unassigned: number
  fixedThisMonth: number
  spentThisMonth: number
}

/** `month` is the first day of the month, e.g. "2026-11-01". */
export function summarizeRequests(list: MaintenanceRequest[], month: string): MaintenanceSummary {
  const monthKey = month.slice(0, 7)
  const open = list.filter(isOpenRequest)
  const fixed = list.filter((r) => r.completedAt?.startsWith(monthKey))
  return {
    open: open.length,
    emergencies: open.filter((r) => r.priority === "emergency").length,
    unassigned: open.filter((r) => r.fixer === null).length,
    fixedThisMonth: fixed.length,
    spentThisMonth: fixed.reduce((sum, r) => sum + (r.cost ?? 0), 0),
  }
}

export type MaintenanceListItem = MaintenanceRequest & { propertyName: string }

export function withPropertyNames(list: MaintenanceRequest[]): MaintenanceListItem[] {
  return list.map((request) => {
    const unit = findUnit(request.unitCode)
    const property = unit ? findProperty(unit.propertyId) : undefined
    return { ...request, propertyName: property?.name ?? "" }
  })
}

export function countOpenByPriority(list: MaintenanceRequest[]): Record<MaintenancePriority, number> {
  const counts: Record<MaintenancePriority, number> = { emergency: 0, high: 0, normal: 0 }
  for (const request of list) if (isOpenRequest(request)) counts[request.priority]++
  return counts
}

export type MonthSpend = { month: string; amount: number; jobs: number }

/** What finished repairs cost, by the month they were finished, for each month given. */
export function spendByMonth(list: MaintenanceRequest[], months: string[]): MonthSpend[] {
  return months.map((month) => {
    const done = list.filter((r) => r.completedAt?.slice(0, 7) === month.slice(0, 7))
    return { month, amount: done.reduce((sum, r) => sum + (r.cost ?? 0), 0), jobs: done.length }
  })
}

/** Average days from report to fix, or null before anything has been fixed. */
export function averageDaysToFix(list: MaintenanceRequest[]): { days: number; jobs: number } | null {
  const done = list.filter((r) => r.completedAt)
  if (done.length === 0) return null
  const total = done.reduce((sum, r) => sum + daysBetween(r.reportedAt, r.completedAt!), 0)
  return { days: total / done.length, jobs: done.length }
}
