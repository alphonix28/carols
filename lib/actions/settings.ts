"use server"

import { formatPhone } from "@/lib/format"
import { staffRoleLabels } from "@/lib/settings"
import {
  billingSchema,
  collectErrors,
  inviteStaffSchema,
  organisationSchema,
  paymentsSchema,
  remindersSchema,
  type FieldErrors,
} from "@/lib/validations/settings"

export type SettingsFormState =
  | { status: "idle" }
  | { status: "saved"; title: string; message?: string }
  | { status: "error"; message: string; errors: FieldErrors }

const fixFields = (errors: FieldErrors): SettingsFormState => ({
  status: "error",
  message: "Fix the marked fields and try again.",
  errors,
})

const text = (formData: FormData, key: string) => String(formData.get(key) ?? "")

// Once sign-in exists, each action checks the person's role first: only owners change payouts and staff.
// Saving comes with Prisma; until then the actions validate and report what would change.

export async function saveOrganisation(_previous: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const parsed = organisationSchema.safeParse({
    name: text(formData, "name"),
    kraPin: text(formData, "kraPin"),
    phone: text(formData, "phone"),
    email: text(formData, "email"),
    county: text(formData, "county"),
    address: text(formData, "address"),
  })
  if (!parsed.success) return fixFields(collectErrors(parsed.error.issues))
  return { status: "saved", title: "Organisation details saved", message: `Receipts now show ${parsed.data.name}.` }
}

export async function saveBilling(_previous: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const parsed = billingSchema.safeParse({
    rentDueDay: text(formData, "rentDueDay"),
    graceDays: text(formData, "graceDays"),
    lateFeeKind: text(formData, "lateFeeKind"),
    lateFeeAmount: text(formData, "lateFeeAmount"),
    lateFeePercent: text(formData, "lateFeePercent"),
    allocationOrder: formData.getAll("allocationOrder").map(String),
    depositMonths: text(formData, "depositMonths"),
    waterRate: text(formData, "waterRate"),
    waterStandingCharge: text(formData, "waterStandingCharge"),
    garbageFee: text(formData, "garbageFee"),
    serviceCharge: text(formData, "serviceCharge"),
  })
  if (!parsed.success) return fixFields(collectErrors(parsed.error.issues))
  // Rules apply from the next invoice so nobody's current bill changes under them.
  return { status: "saved", title: "Billing rules saved", message: "The new rules apply from the next invoice." }
}

export async function savePayments(_previous: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const parsed = paymentsSchema.safeParse({
    collectionKind: text(formData, "collectionKind"),
    shortcode: text(formData, "shortcode"),
    accountFormat: text(formData, "accountFormat"),
    bankName: text(formData, "bankName"),
    bankAccountName: text(formData, "bankAccountName"),
    bankAccountNumber: text(formData, "bankAccountNumber"),
    feeBearer: text(formData, "feeBearer"),
  })
  if (!parsed.success) return fixFields(collectErrors(parsed.error.issues))
  return {
    status: "saved",
    title: "Payment details saved",
    message: parsed.data.bankAccountNumber
      ? `Payouts go to the account ending ${parsed.data.bankAccountNumber.slice(-4)} from the next settlement.`
      : undefined,
  }
}

export async function saveReminders(_previous: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const parsed = remindersSchema.safeParse({
    moments: formData.getAll("moments").map(String),
    channel: text(formData, "channel"),
    quietHours: formData.get("quietHours") === "on",
    template: text(formData, "template"),
  })
  if (!parsed.success) return fixFields(collectErrors(parsed.error.issues))
  const count = parsed.data.moments.length
  return {
    status: "saved",
    title: "Reminders saved",
    message:
      count === 0
        ? "Automatic reminders are off."
        : `Tenants who owe get up to ${count} ${count === 1 ? "reminder" : "reminders"} a month.`,
  }
}

export async function inviteStaff(_previous: SettingsFormState, formData: FormData): Promise<SettingsFormState> {
  const parsed = inviteStaffSchema.safeParse({
    name: text(formData, "name"),
    phone: text(formData, "phone"),
    role: text(formData, "role"),
    propertyIds: formData.getAll("propertyIds").map(String),
  })
  if (!parsed.success) return fixFields(collectErrors(parsed.error.issues))
  const firstName = parsed.data.name.split(/\s+/)[0]
  // The invite SMS comes with Africa's Talking.
  return {
    status: "saved",
    title: `${firstName} invited`,
    message: `${firstName} is invited as ${staffRoleLabels[parsed.data.role].toLowerCase()}. An SMS with a sign-in link goes to ${formatPhone(parsed.data.phone)}.`,
  }
}
