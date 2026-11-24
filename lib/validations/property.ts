import { z } from "zod"

import { kenyanCounties } from "@/lib/data/kenyan-counties"
import { parseAmount } from "@/lib/format"

export const MAX_UNITS = 500

export const propertySchema = z.object({
  name: z.string().trim().min(2, "Enter the property name, for example Kilimani Court").max(80, "Keep the name under 80 characters"),
  county: z.enum(kenyanCounties, "Choose the county"),
  estate: z.string().trim().min(2, "Enter the estate or road, so caretakers and tenants can find it"),
  units: z
    .string()
    .trim()
    .min(1, "Enter how many units it has")
    .refine((value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= MAX_UNITS, `Enter a number from 1 to ${MAX_UNITS}`)
    .transform(Number),
  rent: z
    .string()
    .trim()
    .min(1, "Enter the usual monthly rent")
    .refine((value) => (parseAmount(value) ?? 0) > 0, "Enter an amount in shillings, for example 18,500")
    .transform((value) => parseAmount(value) ?? 0),
})
