// Everyone renting a unit right now, built from units and the rent roll so the
// tenants list, rent roll and unit board always agree.

import { payments, type LedgerPayment } from "@/lib/sample-analytics"
import { applications, maintenanceRequests, rentRoll } from "@/lib/sample-data"
import type { Application, MaintenanceRequest, Tenant } from "@/lib/types"
import { daysBetween, findProperty, units } from "@/lib/units"

// The rent roll only covers this month, so move-in dates live here until there is a leases table.
const movedIn: Record<string, string> = {
  "KIL-A101": "2023-03-01",
  "KIL-A102": "2025-06-01",
  "KIL-A201": "2024-01-01",
  "KIL-A202": "2025-09-01",
  "KIL-A203": "2026-10-01",
  "RUA-01": "2024-08-01",
  "RUA-02": "2022-11-01",
  "RUA-03": "2025-02-01",
  "RUA-04": "2026-04-01",
  "NKR-1": "2021-07-01",
}

const rentByUnit = new Map(rentRoll.map((row) => [row.unitCode, row]))

export const tenants: Tenant[] = units.flatMap((unit) => {
  const row = rentByUnit.get(unit.unitCode)
  if (!unit.tenantName || !unit.tenantPhone || !row) return []
  return [
    {
      id: unit.unitCode.toLowerCase(),
      name: unit.tenantName,
      phone: unit.tenantPhone,
      unitCode: unit.unitCode,
      propertyId: unit.propertyId,
      propertyName: findProperty(unit.propertyId)?.name ?? row.propertyName,
      rent: unit.rent,
      balance: row.due - row.paid,
      rentStatus: row.status,
      daysLate: row.daysLate,
      lastPaymentAt: row.lastPaymentAt,
      movedInAt: movedIn[unit.unitCode] ?? row.lastPaymentAt ?? "",
      moveOutDate: unit.moveOutDate,
    },
  ]
})

export const tenantFilters = ["all", "owing", "paid", "notice"] as const
export type TenantFilter = (typeof tenantFilters)[number]

export function parseTenantFilter(value: string | string[] | undefined): TenantFilter {
  return tenantFilters.find((f) => f === value) ?? "all"
}

export function parseSearch(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

function matchesFilter(tenant: Tenant, filter: TenantFilter): boolean {
  if (filter === "owing") return tenant.balance > 0
  if (filter === "paid") return tenant.balance <= 0
  if (filter === "notice") return tenant.moveOutDate !== null
  return true
}

// Landlords search by whatever they have in hand: a name, a unit code from a
// caretaker, or a number from an M-Pesa message in any of its written forms.
function matchesSearch(tenant: Tenant, query: string): boolean {
  if (!query) return true
  const text = query.toLowerCase()
  if (tenant.name.toLowerCase().includes(text) || tenant.unitCode.toLowerCase().includes(text)) return true
  const digits = query.replace(/\D/g, "").replace(/^(254|0)/, "")
  return digits.length >= 3 && tenant.phone.replace(/\D/g, "").includes(digits)
}

export function filterTenants(list: Tenant[], filter: TenantFilter, query = ""): Tenant[] {
  return (
    list
      .filter((tenant) => matchesFilter(tenant, filter) && matchesSearch(tenant, query))
      // Biggest debt first, then by unit so the rest reads in building order.
      .sort((a, b) => b.balance - a.balance || a.unitCode.localeCompare(b.unitCode))
  )
}

export function countForTenantFilter(list: Tenant[], filter: TenantFilter, query = ""): number {
  return filterTenants(list, filter, query).length
}

export function findTenant(id: string): Tenant | undefined {
  return tenants.find((tenant) => tenant.id === id)
}

export function tenantHref(tenant: Pick<Tenant, "id">): string {
  return `/tenants/${tenant.id}`
}

/** Newest first, only from the day they moved in so a previous tenant's payments never show. */
export function paymentsFor(tenant: Pick<Tenant, "unitCode" | "movedInAt">): LedgerPayment[] {
  return payments
    .filter((payment) => payment.unitCode === tenant.unitCode && payment.paidOn >= tenant.movedInAt)
    .sort((a, b) => b.paidOn.localeCompare(a.paidOn))
}

/** The approved application that got them the unit, when they came in through Carols. */
export function applicationFor(tenant: Pick<Tenant, "name" | "unitCode">): Application | undefined {
  return applications.find(
    (application) =>
      application.status === "approved" &&
      application.applicantName === tenant.name &&
      application.unitCode === tenant.unitCode
  )
}

export function repairsFor(tenant: Pick<Tenant, "unitCode">): MaintenanceRequest[] {
  return maintenanceRequests
    .filter((request) => request.unitCode === tenant.unitCode)
    .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt))
}

export type TenureBand = { label: string; detail: string; count: number }

const bands = [
  { label: "Under 1", detail: "Under 1 year", from: 0, to: 1 },
  { label: "1 to 2", detail: "1 to 2 years", from: 1, to: 2 },
  { label: "2 to 4", detail: "2 to 4 years", from: 2, to: 4 },
  { label: "4+", detail: "4 years or more", from: 4, to: Infinity },
]

/** How long current tenants have stayed. Long stays mean fewer empty months to fill. */
export function tenureBands(list: Pick<Tenant, "movedInAt">[], today: string): TenureBand[] {
  const years = list.filter((t) => t.movedInAt).map((t) => daysBetween(t.movedInAt, today) / 365.25)
  return bands.map((band) => ({
    label: band.label,
    detail: band.detail,
    count: years.filter((y) => y >= band.from && y < band.to).length,
  }))
}

export function averageTenureYears(list: Pick<Tenant, "movedInAt">[], today: string): number {
  const years = list.filter((t) => t.movedInAt).map((t) => daysBetween(t.movedInAt, today) / 365.25)
  return years.length ? years.reduce((sum, y) => sum + y, 0) / years.length : 0
}
