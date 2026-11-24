import { z } from "zod"

import { normalizePhone, parseAmount } from "@/lib/format"

export const holdOptions = ["3", "7", "14"] as const

const amount = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((value) => (parseAmount(value) ?? 0) > 0, "Enter an amount in shillings, for example 25,000")
    .transform((value) => parseAmount(value) ?? 0)

// "Someone else" is a walk-in, often sent by the caretaker; an applicant brings their own details.
export const allocationSchema = z
  .object({
    unitCode: z.string().trim().min(1),
    applicationId: z.string().trim(),
    name: z.string().trim(),
    phone: z.string().trim(),
    moveInDate: z.string().trim().min(1, "Choose the move-in date"),
    rent: amount("Enter the monthly rent"),
    deposit: amount("Enter the deposit"),
    holdDays: z.enum(holdOptions, "Choose how long to hold the unit"),
    sendSms: z.boolean(),
  })
  .refine((value) => value.applicationId !== "" || value.name.split(/\s+/).length >= 2, {
    path: ["name"],
    message: "Enter their full name, at least two names",
  })
  .refine((value) => value.applicationId !== "" || normalizePhone(value.phone) !== null, {
    path: ["phone"],
    message: "Use a Kenyan mobile number, for example 0712 345 678",
  })

export type AllocationField = "applicationId" | "name" | "phone" | "moveInDate" | "rent" | "deposit" | "holdDays"

export type AllocationErrors = Partial<Record<AllocationField, string>>
