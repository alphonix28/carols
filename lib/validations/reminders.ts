import { z } from "zod"

export const remindersSchema = z.object({
  unitCodes: z.array(z.string().trim().min(1)).min(1, "Nobody owes rent, so there is nobody to remind"),
})
