import { z } from "zod"

import type { MaintenanceCategory, MaintenancePriority } from "@/lib/types"

export const repairCategories = [
  "plumbing",
  "electrical",
  "water",
  "doors_locks",
  "painting",
  "other",
] as const satisfies readonly MaintenanceCategory[]

export const repairPriorities = ["emergency", "high", "normal"] as const satisfies readonly MaintenancePriority[]

/** Phone cameras save 2 to 4 MB; anything bigger is likely a video or a scan. */
export const MAX_PHOTO_BYTES = 5_000_000

export const repairSchema = z.object({
  unitCode: z.string().trim().min(1, "Choose the unit"),
  category: z.enum(repairCategories, "Choose what kind of repair it is"),
  priority: z.enum(repairPriorities, "Choose how urgent it is"),
  description: z
    .string()
    .trim()
    .min(10, "Say what is wrong in a few words, for example: kitchen sink leaks")
    .max(500, "Keep it under 500 characters"),
  photoName: z.string().trim(),
  photoSize: z.coerce.number().int().min(0).max(MAX_PHOTO_BYTES, "Choose a photo smaller than 5 MB"),
})
