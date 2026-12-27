import { z } from "zod"

import { normalizedKenyanPhone } from "@/lib/validations/phone"

/** How someone proves the number is theirs: ID digits for tenants, an SMS code for staff or as a fallback. */
export type SignInCheck = "id" | "sms"

export const signInCheckLength: Record<SignInCheck, number> = { id: 4, sms: 6 }

export const signInPhoneSchema = normalizedKenyanPhone("Enter your phone number")

export const signInSchema = z
  .object({
    phone: signInPhoneSchema,
    check: z.enum(["id", "sms"]),
    digits: z.string().regex(/^\d+$/),
  })
  .refine(({ check, digits }) => digits.length === signInCheckLength[check], { path: ["digits"] })
