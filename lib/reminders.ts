// Who gets a rent reminder today and what the SMS says. The settings template talks about
// a due date; these tenants are already past it, so they get a balance message instead.

import { filterRentRoll } from "@/lib/rent"
import { rentRoll } from "@/lib/sample-data"
import { fillTemplate, samplePayments, smsParts } from "@/lib/settings"
import type { RentRollRow } from "@/lib/types"

export const balanceReminderTemplate =
  "Hi {name}, your rent balance for {unit} is {amount}. Please pay via M-Pesa Paybill {paybill}, account {account}. Thank you."

export type ReminderRecipient = {
  unitCode: string
  tenantName: string
  balance: number
}

export function reminderRecipients(rows: RentRollRow[] = rentRoll): ReminderRecipient[] {
  return filterRentRoll(rows, "owing").flatMap((row) =>
    row.tenantName ? [{ unitCode: row.unitCode, tenantName: row.tenantName, balance: row.due - row.paid }] : []
  )
}

export function reminderMessage(recipient: ReminderRecipient): string {
  return fillTemplate(
    balanceReminderTemplate,
    {
      name: recipient.tenantName,
      amount: recipient.balance,
      unit: recipient.unitCode,
      paybill: samplePayments.shortcode,
      dueDate: "",
    },
    samplePayments.accountFormat
  )
}

/** Everything the reminder sheet shows, worked out on the server. */
export function reminderPreview(rows: RentRollRow[] = rentRoll) {
  const recipients = reminderRecipients(rows)
  const preview = recipients[0] ? reminderMessage(recipients[0]) : ""
  return { recipients, preview, smsParts: smsParts(preview) }
}

/** Tenants a payment can be recorded for, with what they still owe. */
export function paymentTenants(rows: RentRollRow[] = rentRoll) {
  return rows.flatMap((row) =>
    row.tenantName ? [{ unitCode: row.unitCode, tenantName: row.tenantName, balance: Math.max(0, row.due - row.paid) }] : []
  )
}
