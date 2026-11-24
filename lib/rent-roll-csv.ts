import { filterRentRoll, rentStatusLabels } from "@/lib/rent"
import { toCsv } from "@/lib/reports"
import type { RentRollRow } from "@/lib/types"

// Same order as the screen, longest overdue first, so the file matches what the landlord saw.
export function rentRollCsv(rows: RentRollRow[]): string {
  return toCsv([
    ["Unit", "Property", "Tenant", "Phone", "Due (KES)", "Paid (KES)", "Balance (KES)", "Status", "Days late", "Last payment"],
    ...filterRentRoll(rows, "all").map((row) => [
      row.unitCode,
      row.propertyName,
      row.tenantName ?? "",
      row.phone ?? "",
      row.due,
      row.paid,
      row.due - row.paid,
      rentStatusLabels[row.status],
      row.daysLate,
      row.lastPaymentAt ?? "",
    ]),
  ])
}

export function rentRollFileName(month: string): string {
  return `rent-roll-${month.slice(0, 7)}.csv`
}
