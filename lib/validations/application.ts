import { z } from "zod"

import { kenyanCounties } from "@/lib/data/kenyan-counties"
import { normalizePhone, parseAmount } from "@/lib/format"

// The form keeps every value as the text the person typed, so a half-filled
// draft can be saved and restored. Schemas below check and clean that text.
export type ApplicationDraft = {
  moveInDate: string
  occupants: string
  fullName: string
  idType: "" | "national_id" | "alien_id" | "passport"
  idNumber: string
  dateOfBirth: string
  phone: string
  email: string
  county: string
  estate: string
  landlordName: string
  landlordPhone: string
  incomeSource: "" | "employed" | "self_employed" | "other"
  employer: string
  monthlyIncome: string
  kinName: string
  kinRelationship: string
  kinPhone: string
  consentData: boolean
  consentChecks: boolean
  declaration: boolean
}

export const emptyApplicationDraft: ApplicationDraft = {
  moveInDate: "",
  occupants: "1",
  fullName: "",
  idType: "national_id",
  idNumber: "",
  dateOfBirth: "",
  phone: "",
  email: "",
  county: "",
  estate: "",
  landlordName: "",
  landlordPhone: "",
  incomeSource: "",
  employer: "",
  monthlyIncome: "",
  kinName: "",
  kinRelationship: "",
  kinPhone: "",
  consentData: false,
  consentChecks: false,
  declaration: false,
}

export type ApplicationField = keyof ApplicationDraft

function todayInNairobi(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date())
}

function yearsSince(isoDate: string): number {
  const born = new Date(isoDate)
  const now = new Date()
  let years = now.getFullYear() - born.getFullYear()
  const beforeBirthday =
    now.getMonth() < born.getMonth() ||
    (now.getMonth() === born.getMonth() && now.getDate() < born.getDate())
  if (beforeBirthday) years--
  return years
}

const required = (message: string) => z.string().trim().min(1, message)

const kenyanPhone = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((value) => normalizePhone(value) !== null, "Use a Kenyan mobile number, for example 0712 345 678")

const optionalKenyanPhone = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || normalizePhone(value) !== null,
    "Use a Kenyan mobile number, for example 0712 345 678"
  )

export const moveInSchema = z.object({
  moveInDate: required("Choose the day you want to move in").refine(
    (value) => value >= todayInNairobi(),
    "Choose today or a later date"
  ),
  occupants: required("Say how many people will live here").refine((value) => {
    const n = Number(value)
    return Number.isInteger(n) && n >= 1 && n <= 12
  }, "Enter a number from 1 to 12"),
})

const nationalIdCheck = {
  check: (value: { idType: string; idNumber: string }) =>
    value.idType !== "national_id" || /^\d{6,9}$/.test(value.idNumber.replace(/\s/g, "")),
  options: { path: ["idNumber"], message: "A National ID number is 6 to 9 digits" },
}

export const aboutSchema = z
  .object({
    fullName: required("Enter your full name as it is on your ID").refine(
      (value) => value.split(/\s+/).length >= 2,
      "Enter at least two names"
    ),
    idType: z.enum(["national_id", "alien_id", "passport"], "Choose your ID type"),
    idNumber: required("Enter your ID number"),
    dateOfBirth: required("Enter your date of birth").refine(
      (value) => yearsSince(value) >= 18,
      "You need to be 18 or older to sign a tenancy agreement"
    ),
    phone: kenyanPhone("Enter your M-Pesa phone number"),
    email: z.union([z.literal(""), z.email("Check the email address, or leave it empty")]),
  })
  .refine(nationalIdCheck.check, nationalIdCheck.options)

export const residenceSchema = z.object({
  county: z.enum(kenyanCounties, "Choose the county you live in now"),
  estate: required("Enter your estate or area, for example Kilimani"),
  landlordName: z.string().trim(),
  landlordPhone: optionalKenyanPhone,
})

export const incomeSchema = z.object({
  incomeSource: z.enum(["employed", "self_employed", "other"], "Choose how you earn your income"),
  employer: required("Enter your employer or business name"),
  monthlyIncome: required("Enter your monthly income").refine(
    (value) => (parseAmount(value) ?? 0) > 0,
    "Enter an amount in shillings, for example 80,000"
  ),
})

export const kinSchema = z.object({
  kinName: required("Enter the name of your next of kin"),
  kinRelationship: required("Say how you are related, for example sister"),
  kinPhone: kenyanPhone("Enter their phone number"),
})

export const consentSchema = z.object({
  consentData: z.literal(true, "You need to agree to this to apply"),
  consentChecks: z.literal(true, "You need to agree to this to apply"),
  declaration: z.literal(true, "Confirm that your details are true"),
})

export const applicationSchema = z.object({
  unitCode: z.string().trim().min(1),
  ...moveInSchema.shape,
  ...aboutSchema.shape,
  ...residenceSchema.shape,
  ...incomeSchema.shape,
  ...kinSchema.shape,
  ...consentSchema.shape,
}).refine(nationalIdCheck.check, nationalIdCheck.options)


export type ApplicationErrors = Partial<Record<ApplicationField, string>>

/** Runs one schema and returns the first message for each field. */
export function validateDraft(
  schema: z.ZodType,
  draft: ApplicationDraft & { unitCode?: string }
): ApplicationErrors {
  const result = schema.safeParse(draft)
  if (result.success) return {}
  const errors: ApplicationErrors = {}
  for (const issue of result.error.issues) {
    const field = issue.path[0] as ApplicationField | undefined
    if (field && !errors[field]) errors[field] = issue.message
  }
  return errors
}
