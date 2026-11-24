import { z } from "zod"

import type { ScreeningCheckId } from "@/lib/types"

export const decisions = ["keep", "approve", "decline"] as const

export type Decision = (typeof decisions)[number]

export const declineReasons = {
  income: "Income is too low for the rent",
  references: "Landlord or employer did not confirm the details",
  documents: "Documents are missing or do not match",
  unit_taken: "The unit went to another applicant",
  other: "Another reason (say why in the note)",
} as const

export type DeclineReason = keyof typeof declineReasons

const checkIds = ["id", "income", "employer", "landlord", "kin"] as const satisfies readonly ScreeningCheckId[]

export const decisionSchema = z
  .object({
    applicationId: z.string().trim().min(1),
    decision: z.enum(decisions, "Choose what to do with this application"),
    declineReason: z.union([z.literal(""), z.enum(Object.keys(declineReasons) as [DeclineReason, ...DeclineReason[]])]),
    note: z.string().trim().max(1000, "Keep the note under 1,000 characters"),
    checks: z.array(z.enum(checkIds)),
  })
  .refine((value) => value.decision !== "decline" || value.declineReason !== "", {
    path: ["declineReason"],
    message: "Choose a reason. The applicant can ask for it under the Data Protection Act.",
  })
  .refine((value) => value.declineReason !== "other" || value.note !== "", {
    path: ["note"],
    message: "Say why you are declining",
  })

export type DecisionField = "decision" | "declineReason" | "note"

export type DecisionErrors = Partial<Record<DecisionField, string>>
