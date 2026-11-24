import { z } from "zod"

import { parseAmount } from "@/lib/format"

export const recordedPaymentMethods = ["mpesa", "bank", "cash"] as const
export type RecordedPaymentMethod = (typeof recordedPaymentMethods)[number]

// M-Pesa confirmation codes are 10 letters and digits, e.g. SKL3XYZ123.
const MPESA_CODE = /^[A-Z0-9]{10}$/

export const paymentSchema = z
  .object({
    unitCode: z.string().trim().min(1, "Choose the tenant who paid"),
    amount: z
      .string()
      .trim()
      .min(1, "Enter the amount paid")
      .refine((value) => (parseAmount(value) ?? 0) > 0, "Enter an amount in shillings, for example 25,000")
      .transform((value) => parseAmount(value) ?? 0),
    method: z.enum(recordedPaymentMethods, "Choose how they paid"),
    mpesaCode: z.string().trim().toUpperCase(),
    paidOn: z.string().trim().min(1, "Choose the day they paid"),
  })
  .refine((value) => value.method !== "mpesa" || MPESA_CODE.test(value.mpesaCode), {
    path: ["mpesaCode"],
    message: "Enter the 10 character code from the M-Pesa SMS, for example SKL3XYZ123",
  })
