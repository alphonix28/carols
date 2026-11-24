import { z } from "zod"

import { normalizePhone, parseAmount } from "@/lib/format"
import type { MaintenanceCategory } from "@/lib/types"

/** M-Pesa will not send a prompt for less than this. */
export const MIN_MPESA_AMOUNT = 10

// The ceiling is what they owe, so the prompt never takes more than the balance.
export function mpesaPaymentSchema(balance: number) {
  return z.object({
    amount: z
      .string()
      .trim()
      .min(1, "Enter how much to pay")
      .transform((value) => parseAmount(value) ?? 0)
      .refine((value) => value >= MIN_MPESA_AMOUNT, `Pay at least KES ${MIN_MPESA_AMOUNT}`)
      .refine((value) => value <= balance, "That is more than you owe"),
    phone: z
      .string()
      .trim()
      .refine((value) => normalizePhone(value) !== null, "Use a Safaricom number, for example 0712 345 678")
      .transform((value) => normalizePhone(value) ?? ""),
  })
}

export type MpesaPaymentField = "amount" | "phone"

export type MpesaPaymentErrors = Partial<Record<MpesaPaymentField, string>>

export const repairCategories = [
  "plumbing",
  "electrical",
  "water",
  "doors_locks",
  "painting",
  "other",
] as const satisfies readonly MaintenanceCategory[]

export const repairVisitTimes = ["morning", "afternoon", "evening", "anytime"] as const

export type RepairVisitTime = (typeof repairVisitTimes)[number]

export const repairVisitTimeLabels: Record<RepairVisitTime, { label: string; description: string }> = {
  morning: { label: "Morning", description: "8am to 12pm" },
  afternoon: { label: "Afternoon", description: "12pm to 5pm" },
  evening: { label: "Evening", description: "5pm to 7pm" },
  anytime: { label: "Any time", description: "The caretaker can let them in" },
}

export const REPAIR_DESCRIPTION_MAX = 300

/** Photos are shrunk on the phone first, so anything bigger than this is not one of ours. */
export const REPAIR_PHOTO_MAX_BYTES = 900_000

export const repairSchema = z.object({
  category: z.enum(repairCategories, "Choose what needs fixing"),
  description: z
    .string()
    .trim()
    .min(10, "Say what is wrong in a few words, for example \"Kitchen tap leaking\"")
    .max(REPAIR_DESCRIPTION_MAX, `Keep it under ${REPAIR_DESCRIPTION_MAX} characters`),
  bestTime: z.enum(repairVisitTimes, "Choose when a fixer can come"),
  photo: z
    .instanceof(File)
    .nullable()
    .refine((file) => !file || file.type.startsWith("image/"), "Choose a photo, not another kind of file")
    .refine((file) => !file || file.size <= REPAIR_PHOTO_MAX_BYTES, "This photo is too big. Try another one"),
})

export type RepairField = "category" | "description" | "bestTime" | "photo"

export type RepairErrors = Partial<Record<RepairField, string>>
