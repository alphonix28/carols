// Payment history behind the dashboard charts. Kept apart from sample-data.ts
// because it is shaped like the ledger the database will hold: one row per
// payment, one row per property per month. November matches the rent roll exactly.

export type PaymentMethod = "mpesa_prompt" | "paybill" | "bank" | "cash"

export type LedgerPayment = {
  propertyId: string
  unitCode: string
  amount: number
  /** ISO date, Africa/Nairobi. */
  paidOn: string
  method: PaymentMethod
}

export type MonthlyTotals = {
  propertyId: string
  /** First day of the month. */
  month: string
  expected: number
  collected: number
  occupiedUnits: number
  totalUnits: number
}

export const TODAY = "2026-11-21"

export const payments: LedgerPayment[] = [
  // November 2026
  { propertyId: "kilimani-court", unitCode: "KIL-A101", amount: 25000, paidOn: "2026-11-01", method: "mpesa_prompt" },
  { propertyId: "kilimani-court", unitCode: "KIL-A203", amount: 27000, paidOn: "2026-11-01", method: "bank" },
  { propertyId: "kilimani-court", unitCode: "KIL-A102", amount: 10000, paidOn: "2026-11-03", method: "paybill" },
  { propertyId: "kilimani-court", unitCode: "KIL-A201", amount: 27000, paidOn: "2026-11-04", method: "mpesa_prompt" },
  { propertyId: "ruaka-heights", unitCode: "RUA-04", amount: 18500, paidOn: "2026-11-01", method: "mpesa_prompt" },
  { propertyId: "ruaka-heights", unitCode: "RUA-02", amount: 18500, paidOn: "2026-11-02", method: "paybill" },
  { propertyId: "ruaka-heights", unitCode: "RUA-03", amount: 9000, paidOn: "2026-11-06", method: "cash" },
  { propertyId: "milimani-house", unitCode: "NKR-1", amount: 32000, paidOn: "2026-11-05", method: "bank" },
  // October 2026
  { propertyId: "kilimani-court", unitCode: "KIL-A101", amount: 25000, paidOn: "2026-10-01", method: "mpesa_prompt" },
  { propertyId: "kilimani-court", unitCode: "KIL-A203", amount: 27000, paidOn: "2026-10-01", method: "bank" },
  { propertyId: "kilimani-court", unitCode: "KIL-A202", amount: 20000, paidOn: "2026-10-02", method: "paybill" },
  { propertyId: "kilimani-court", unitCode: "KIL-A201", amount: 27000, paidOn: "2026-10-03", method: "mpesa_prompt" },
  { propertyId: "kilimani-court", unitCode: "KIL-A102", amount: 25000, paidOn: "2026-10-04", method: "paybill" },
  { propertyId: "ruaka-heights", unitCode: "RUA-04", amount: 18500, paidOn: "2026-10-01", method: "mpesa_prompt" },
  { propertyId: "ruaka-heights", unitCode: "RUA-02", amount: 18500, paidOn: "2026-10-02", method: "paybill" },
  { propertyId: "ruaka-heights", unitCode: "RUA-01", amount: 18500, paidOn: "2026-10-05", method: "mpesa_prompt" },
  { propertyId: "ruaka-heights", unitCode: "RUA-03", amount: 10000, paidOn: "2026-10-07", method: "cash" },
  { propertyId: "milimani-house", unitCode: "NKR-1", amount: 32000, paidOn: "2026-10-04", method: "bank" },
]

const months = [
  "2025-12-01", "2026-01-01", "2026-02-01", "2026-03-01", "2026-04-01", "2026-05-01",
  "2026-06-01", "2026-07-01", "2026-08-01", "2026-09-01", "2026-10-01", "2026-11-01",
]

type Series = { expected: number[]; collected: number[]; occupied: number[]; units: number }

const history: Record<string, Series> = {
  "kilimani-court": {
    units: 6,
    expected: [156000, 156000, 158000, 158000, 131000, 131000, 158000, 158000, 158000, 131000, 131000, 131000],
    collected: [150000, 149000, 158000, 152000, 126000, 131000, 154000, 158000, 146000, 127000, 124000, 89000],
    occupied: [6, 6, 6, 6, 5, 5, 6, 6, 6, 5, 5, 5],
  },
  "ruaka-heights": {
    units: 5,
    expected: [92500, 92500, 92500, 74000, 74000, 92500, 92500, 92500, 92500, 92500, 74000, 74000],
    collected: [88000, 92500, 83000, 74000, 70000, 92500, 90000, 84500, 92500, 88000, 65500, 46000],
    occupied: [5, 5, 5, 4, 4, 5, 5, 5, 5, 5, 4, 4],
  },
  "milimani-house": {
    units: 1,
    expected: Array(12).fill(32000),
    collected: Array(12).fill(32000),
    occupied: Array(12).fill(1),
  },
}

export const monthlyTotals: MonthlyTotals[] = Object.entries(history).flatMap(([propertyId, s]) =>
  months.map((month, i) => ({
    propertyId,
    month,
    expected: s.expected[i],
    collected: s.collected[i],
    occupiedUnits: s.occupied[i],
    totalUnits: s.units,
  }))
)
