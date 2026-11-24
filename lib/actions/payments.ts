"use server"

import { formatKES, monthName } from "@/lib/format"
import { fixFields, formText, type FormState } from "@/lib/form-state"
import { reminderRecipients } from "@/lib/reminders"
import { TODAY } from "@/lib/sample-analytics"
import { SAMPLE_MONTH, rentRoll } from "@/lib/sample-data"
import { paymentSchema } from "@/lib/validations/payment"
import { remindersSchema } from "@/lib/validations/reminders"
import { collectErrors } from "@/lib/validations/settings"

// Once sign-in exists, each action checks that this manager looks after the unit's property.
// Saving comes with Prisma and SMS with Africa's Talking; until then they validate and report.

export async function recordPayment(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = paymentSchema.safeParse({
    unitCode: formText(formData, "unitCode"),
    amount: formText(formData, "amount"),
    method: formText(formData, "method"),
    mpesaCode: formText(formData, "mpesaCode"),
    paidOn: formText(formData, "paidOn"),
  })
  const errors = parsed.success ? {} : collectErrors(parsed.error.issues)

  const row = rentRoll.find((r) => r.unitCode === formText(formData, "unitCode") && r.tenantName)
  if (!errors.unitCode && !row) errors.unitCode = "Nobody lives in this unit. Choose another tenant"
  const paidOn = formText(formData, "paidOn")
  if (!errors.paidOn && paidOn > TODAY) errors.paidOn = "The payment date cannot be after today"

  if (!parsed.success || !row || Object.keys(errors).length > 0) return fixFields(errors)

  const { amount } = parsed.data
  const left = row.due - row.paid - amount
  const detail =
    left > 0
      ? `${row.tenantName} still owes ${formatKES(left)} for ${monthName(SAMPLE_MONTH)}.`
      : left < 0
        ? `${formatKES(-left)} more than the balance. It carries over to next month.`
        : `${row.tenantName} has paid in full.`
  return { status: "saved", message: `${formatKES(amount)} recorded for ${row.unitCode}`, detail }
}

export async function sendReminders(_previous: FormState, formData: FormData): Promise<FormState> {
  const parsed = remindersSchema.safeParse({ unitCodes: formData.getAll("unitCode").map(String) })
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message, errors: {} }

  // Only tenants who still owe get the SMS, even if the list on screen was out of date.
  const owing = new Set(reminderRecipients().map((r) => r.unitCode))
  const count = parsed.data.unitCodes.filter((code) => owing.has(code)).length
  if (count === 0) return { status: "error", message: "Everyone on this list has paid since. Nobody was sent a reminder.", errors: {} }

  return { status: "saved", message: `Reminder sent to ${count} ${count === 1 ? "tenant" : "tenants"}` }
}
