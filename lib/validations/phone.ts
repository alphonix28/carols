import { z } from "zod"

import { localPhoneDigits, normalizePhone } from "@/lib/format"

const LOCAL_LENGTH = 9
// Non-breaking spaces keep the number on one line at 360px.
const EXAMPLE = "0712\u00a0345\u00a0678"

/** What is wrong with a number that normalizePhone turned down, so people know what to fix. */
export function phoneProblem(raw: string, emptyMessage = "Enter a phone number"): string {
  if (raw.trim() === "") return emptyMessage
  const digits = localPhoneDigits(raw)
  if (digits.length < LOCAL_LENGTH) return `This number is too short. It should look like ${EXAMPLE}`
  if (digits.length > LOCAL_LENGTH) return `This number is too long. It should look like ${EXAMPLE}`
  return "Use a Kenyan mobile number. They start with 07 or 01"
}

/** Checks the number but keeps the text as typed, for forms that save and restore drafts. */
export const kenyanPhone = (emptyMessage?: string) =>
  z
    .string()
    .trim()
    .refine((value) => normalizePhone(value) !== null, {
      error: (issue) => phoneProblem(String(issue.input), emptyMessage),
    })

export const optionalKenyanPhone = z.union([z.string().trim().length(0), kenyanPhone()], {
  error: (issue) => phoneProblem(String(issue.input ?? "")),
})

/** Same check, but hands back 254712345678 for looking people up and for M-Pesa. */
export const normalizedKenyanPhone = (emptyMessage?: string) =>
  kenyanPhone(emptyMessage).transform((value) => normalizePhone(value) ?? "")
