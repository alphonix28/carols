// One receipt per ledger payment, for the landlord's payment pages and anywhere
// that links to a single payment.

import { payments, type LedgerPayment, type PaymentMethod } from "@/lib/sample-analytics"
import { tenants } from "@/lib/tenants"
import { findProperty, findUnit } from "@/lib/units"

// The ledger has one payment per unit per day, so unit and date make a stable,
// readable id until payments get their own ids from the database.
export function receiptId(payment: Pick<LedgerPayment, "unitCode" | "paidOn">): string {
  return `${payment.unitCode}-${payment.paidOn}`.toLowerCase()
}

export function receiptHref(payment: Pick<LedgerPayment, "unitCode" | "paidOn">): string {
  return `/payments/${receiptId(payment)}`
}

// What M-Pesa or the bank sent back. Cash has no code. Lives here until the
// ledger stores it.
const references: Record<string, string> = {
  "kil-a101-2026-11-01": "SKA1QW7RT2",
  "kil-a203-2026-11-01": "FT26305KQ81M",
  "kil-a102-2026-11-03": "SKL3XYZ123",
  "kil-a201-2026-11-04": "SKD4LM2PZ9",
  "rua-04-2026-11-01": "SKA7HN3VB5",
  "rua-02-2026-11-02": "SKB2CX8JT4",
  "nkr-1-2026-11-05": "FT26309NR22K",
  "kil-a101-2026-10-01": "SJA1RT5MQ8",
  "kil-a203-2026-10-01": "FT26274KQ17C",
  "kil-a202-2026-10-02": "SJB2WE6NY3",
  "kil-a201-2026-10-03": "SJC3PL9KX1",
  "kil-a102-2026-10-04": "SJD4ZU2HG6",
  "rua-04-2026-10-01": "SJA8VB4TR7",
  "rua-02-2026-10-02": "SJB5KD1MW9",
  "rua-01-2026-10-05": "SJE5QN7CP2",
  "nkr-1-2026-10-04": "FT26277NR05D",
}

export type PaymentReceipt = LedgerPayment & {
  id: string
  /** M-Pesa confirmation code or bank reference. Null for cash. */
  reference: string | null
  tenantName: string | null
  tenantPhone: string | null
  tenantId: string | null
  propertyName: string
  /** The month the payment counts towards, first day of the month. */
  period: string
  /** Rent for that month, whole shillings. */
  rent: number
  /** What was still owed for the month once this payment came in. Negative is credit. */
  balanceAfter: number
}

export function referenceLabel(method: PaymentMethod): string {
  return method === "bank" ? "Bank reference" : "M-Pesa code"
}

export function findReceipt(id: string): PaymentReceipt | undefined {
  const payment = payments.find((p) => receiptId(p) === id)
  if (!payment) return undefined

  const unit = findUnit(payment.unitCode)
  const period = `${payment.paidOn.slice(0, 7)}-01`
  const rent = unit?.rent ?? 0
  const paidSoFar = payments
    .filter((p) => p.unitCode === payment.unitCode && p.paidOn.startsWith(period.slice(0, 7)) && p.paidOn <= payment.paidOn)
    .reduce((sum, p) => sum + p.amount, 0)
  // Only the tenant living there on the day; a previous tenant's receipt never shows the new name.
  const tenant = tenants.find((t) => t.unitCode === payment.unitCode && t.movedInAt <= payment.paidOn)

  return {
    ...payment,
    id: receiptId(payment),
    reference: payment.method === "cash" ? null : (references[receiptId(payment)] ?? null),
    tenantName: tenant?.name ?? null,
    tenantPhone: tenant?.phone ?? null,
    tenantId: tenant?.id ?? null,
    propertyName: (unit && findProperty(unit.propertyId)?.name) ?? "",
    period,
    rent,
    balanceAfter: rent - paidSoFar,
  }
}

export function allReceiptIds(): string[] {
  return payments.map(receiptId)
}
