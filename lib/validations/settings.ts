import { z } from "zod"

import { normalizePhone, parseAmount } from "@/lib/format"
import {
  accountFormats,
  chargeKinds,
  collectionKinds,
  feeBearers,
  lateFeeKinds,
  reminderChannels,
  reminderMoments,
  staffRoles,
} from "@/lib/settings"

const phone = z
  .string()
  .trim()
  .refine((value) => normalizePhone(value) !== null, "Use a Kenyan mobile number, for example 0712 345 678")

/** Shillings typed as "25,000" or "25000". Zero is allowed where a charge can be switched off. */
const shillings = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((value) => parseAmount(value) !== null, "Enter an amount in shillings, for example 500")
    .transform((value) => parseAmount(value) ?? 0)

const wholeNumber = (min: number, max: number, message: string) =>
  z.coerce.number(message).int(message).min(min, message).max(max, message)

export const organisationSchema = z.object({
  name: z.string().trim().min(2, "Enter the name tenants see on receipts"),
  // KRA PINs are a letter, nine digits and a letter, e.g. P051234567X or A012345678Z.
  kraPin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[AP]\d{9}[A-Z]$/, "A KRA PIN looks like P051234567X"),
  phone,
  email: z.email("Enter an email address, for example accounts@example.co.ke"),
  county: z.string().trim().min(1, "Choose a county"),
  address: z.string().trim().min(3, "Enter a street or building tenants can find"),
})

export const billingSchema = z
  .object({
    rentDueDay: wholeNumber(1, 28, "Choose a day from 1 to 28"),
    graceDays: wholeNumber(0, 14, "Choose 0 to 14 days"),
    lateFeeKind: z.enum(lateFeeKinds, "Choose how late fees work"),
    lateFeeAmount: shillings("Enter the late fee"),
    lateFeePercent: wholeNumber(1, 20, "Enter a percentage from 1 to 20"),
    allocationOrder: z
      .array(z.enum(chargeKinds))
      .refine((order) => new Set(order).size === chargeKinds.length, "Keep every charge in the list"),
    depositMonths: wholeNumber(0, 3, "Choose 0 to 3 months"),
    waterRate: shillings("Enter the price per unit of water"),
    waterStandingCharge: shillings("Enter 0 if there is no standing charge"),
    garbageFee: shillings("Enter 0 if you do not charge for garbage"),
    serviceCharge: shillings("Enter 0 if there is no service charge"),
  })
  .refine((value) => value.lateFeeKind !== "flat" || value.lateFeeAmount > 0, {
    path: ["lateFeeAmount"],
    message: "Enter the late fee, or choose no late fee",
  })

export const paymentsSchema = z
  .object({
    collectionKind: z.enum(collectionKinds, "Choose Paybill or Till"),
    shortcode: z
      .string()
      .trim()
      .regex(/^\d{5,7}$/, "A Paybill or Till number is 5 to 7 digits"),
    accountFormat: z.enum(accountFormats),
    bankName: z.string().trim().min(2, "Enter the bank"),
    bankAccountName: z.string().trim().min(2, "Enter the name on the account"),
    // Blank keeps the account already saved; a new number replaces it.
    bankAccountNumber: z
      .string()
      .trim()
      .transform((value) => value.replace(/[\s-]/g, ""))
      .refine((value) => value === "" || /^\d{6,16}$/.test(value), "Enter 6 to 16 digits, or leave blank"),
    feeBearer: z.enum(feeBearers),
  })

export const remindersSchema = z.object({
  moments: z.array(z.enum(reminderMoments)),
  channel: z.enum(reminderChannels, "Choose how to send reminders"),
  quietHours: z.boolean(),
  template: z
    .string()
    .trim()
    .min(20, "Write the reminder tenants get")
    .max(459, "Keep it to 3 SMS parts or fewer")
    .refine((value) => value.includes("{amount}"), "Include {amount} so tenants know what to pay"),
})

export const inviteStaffSchema = z
  .object({
    name: z
      .string()
      .trim()
      .refine((value) => value.split(/\s+/).length >= 2, "Enter their full name, at least two names"),
    phone,
    role: z.enum(staffRoles, "Choose a role"),
    propertyIds: z.array(z.string()),
  })
  .refine((value) => value.role !== "caretaker" || value.propertyIds.length > 0, {
    path: ["propertyIds"],
    message: "Choose at least one property for the caretaker",
  })

export type FieldErrors = Partial<Record<string, string>>

/** First message per field, so the whole form can be fixed in one go. */
export function collectErrors(issues: z.core.$ZodIssue[]): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of issues) {
    const field = issue.path[0]
    if (typeof field === "string" && !errors[field]) errors[field] = issue.message
  }
  return errors
}
