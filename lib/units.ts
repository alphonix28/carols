// Units inside each property, and what the landlord can do with each one.
// Tenant names come from the rent roll so the two never disagree.

import { applications, properties, rentRoll } from "@/lib/sample-data"
import type { Application, Unit, UnitStatus, UnitType } from "@/lib/types"

export const unitTypeLabels: Record<UnitType, string> = {
  single_room: "Single room",
  bedsitter: "Bedsitter",
  one_bedroom: "1 bedroom",
  two_bedroom: "2 bedroom",
  three_bedroom: "3 bedroom",
  shop: "Shop",
}

export const unitStatusLabels: Record<UnitStatus, string> = {
  occupied: "Let",
  notice: "Moving out",
  reserved: "Allocated",
  vacant: "Vacant",
  maintenance: "Being repaired",
}

// Order used in legends and counts: from settled to needing action.
export const unitStatusOrder: UnitStatus[] = ["occupied", "notice", "reserved", "vacant", "maintenance"]

export function floorLabel(floor: number): string {
  if (floor === 0) return "Ground floor"
  const suffix = floor === 1 ? "st" : floor === 2 ? "nd" : floor === 3 ? "rd" : "th"
  return `${floor}${suffix} floor`
}

type UnitSeed = Omit<Unit, "tenantName" | "tenantPhone" | "allocation" | "vacantSince" | "moveOutDate" | "maintenanceNote"> &
  Partial<Pick<Unit, "vacantSince" | "moveOutDate" | "maintenanceNote">>

const seeds: UnitSeed[] = [
  { unitCode: "KIL-A101", propertyId: "kilimani-court", floor: 0, type: "two_bedroom", rent: 25000, deposit: 25000, waterDeposit: 2000, status: "occupied" },
  { unitCode: "KIL-A102", propertyId: "kilimani-court", floor: 0, type: "two_bedroom", rent: 25000, deposit: 25000, waterDeposit: 2000, status: "occupied" },
  { unitCode: "KIL-A103", propertyId: "kilimani-court", floor: 0, type: "two_bedroom", rent: 25000, deposit: 25000, waterDeposit: 2000, status: "vacant", vacantSince: "2026-10-31" },
  { unitCode: "KIL-A201", propertyId: "kilimani-court", floor: 1, type: "two_bedroom", rent: 27000, deposit: 27000, waterDeposit: 2000, status: "occupied" },
  { unitCode: "KIL-A202", propertyId: "kilimani-court", floor: 1, type: "two_bedroom", rent: 27000, deposit: 27000, waterDeposit: 2000, status: "occupied" },
  { unitCode: "KIL-A203", propertyId: "kilimani-court", floor: 1, type: "two_bedroom", rent: 27000, deposit: 27000, waterDeposit: 2000, status: "occupied" },
  { unitCode: "RUA-01", propertyId: "ruaka-heights", floor: 0, type: "one_bedroom", rent: 18500, deposit: 18500, waterDeposit: 1500, status: "occupied" },
  { unitCode: "RUA-02", propertyId: "ruaka-heights", floor: 0, type: "one_bedroom", rent: 18500, deposit: 18500, waterDeposit: 1500, status: "notice", moveOutDate: "2026-11-30" },
  { unitCode: "RUA-03", propertyId: "ruaka-heights", floor: 1, type: "one_bedroom", rent: 18500, deposit: 18500, waterDeposit: 1500, status: "occupied" },
  { unitCode: "RUA-04", propertyId: "ruaka-heights", floor: 1, type: "one_bedroom", rent: 18500, deposit: 18500, waterDeposit: 1500, status: "occupied" },
  { unitCode: "RUA-05", propertyId: "ruaka-heights", floor: 1, type: "one_bedroom", rent: 18500, deposit: 18500, waterDeposit: 1500, status: "vacant", vacantSince: "2026-11-01" },
  { unitCode: "NKR-1", propertyId: "milimani-house", floor: 0, type: "three_bedroom", rent: 32000, deposit: 64000, waterDeposit: 3000, status: "occupied" },
]

const tenants = new Map(rentRoll.map((row) => [row.unitCode, row]))

export const units: Unit[] = seeds.map((seed) => {
  const tenant = tenants.get(seed.unitCode)
  const hasTenant = seed.status === "occupied" || seed.status === "notice"
  return {
    vacantSince: null,
    moveOutDate: null,
    maintenanceNote: null,
    ...seed,
    tenantName: hasTenant ? (tenant?.tenantName ?? null) : null,
    tenantPhone: hasTenant ? (tenant?.phone ?? null) : null,
    allocation: null,
  }
})

export function findProperty(id: string) {
  return properties.find((p) => p.id === id)
}

export function unitsForProperty(propertyId: string): Unit[] {
  return units.filter((u) => u.propertyId === propertyId)
}

export function findUnit(unitCode: string): Unit | undefined {
  return units.find((u) => u.unitCode === unitCode)
}

/** A unit can go to someone new if it is empty, or its tenant has given notice. */
export function canAllocate(unit: Pick<Unit, "status">): boolean {
  return unit.status === "vacant" || unit.status === "notice"
}

/** The first day a new tenant can move in: today for an empty unit, the day after move-out otherwise. */
export function earliestMoveIn(unit: Pick<Unit, "status" | "moveOutDate">, today: string): string {
  if (unit.status === "notice" && unit.moveOutDate) return addDays(unit.moveOutDate, 1)
  return today
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(`${toIso}T00:00:00Z`) - Date.parse(`${fromIso}T00:00:00Z`)) / 86_400_000)
}

export type UnitCounts = Record<UnitStatus, number> & { total: number }

export function countUnits(list: Pick<Unit, "status">[]): UnitCounts {
  const counts: UnitCounts = { occupied: 0, notice: 0, reserved: 0, vacant: 0, maintenance: 0, total: list.length }
  for (const unit of list) counts[unit.status]++
  return counts
}

/** Rent the landlord is not getting this month because units stand empty. */
export function monthlyRentLost(list: Pick<Unit, "status" | "rent">[]): number {
  return list.filter((u) => u.status === "vacant" || u.status === "maintenance").reduce((sum, u) => sum + u.rent, 0)
}

export type AllocationCandidates = {
  /** Approved for this unit, or for another unit in the same property and not yet housed. */
  approved: Application[]
  /** Still waiting for a decision on this unit. */
  waitingCount: number
}

const housed = new Set(rentRoll.map((row) => row.tenantName).filter(Boolean))

export function allocationCandidates(unit: Pick<Unit, "unitCode" | "propertyId">): AllocationCandidates {
  const propertyName = findProperty(unit.propertyId)?.name
  const approved = applications
    .filter((a) => a.status === "approved" && !housed.has(a.applicantName))
    .filter((a) => a.unitCode === unit.unitCode || a.propertyName === propertyName)
    // Someone who applied for this exact unit comes first.
    .sort((a, b) => Number(b.unitCode === unit.unitCode) - Number(a.unitCode === unit.unitCode))
  const waitingCount = applications.filter(
    (a) => a.unitCode === unit.unitCode && (a.status === "new" || a.status === "in_review")
  ).length
  return { approved, waitingCount }
}
