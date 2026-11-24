import type { VacantUnit } from "@/lib/types"
import type {
  ApplicationDraft,
  ApplicationErrors,
  ApplicationField,
} from "@/lib/validations/application"

export type ApplicationFiles = {
  idFront: File | null
  idBack: File | null
  incomeProof: File | null
}

export type ApplicationFileErrors = Partial<Record<keyof ApplicationFiles, string>>

export type StepProps = {
  unit: VacantUnit
  draft: ApplicationDraft
  errors: ApplicationErrors
  update: <F extends ApplicationField>(field: F, value: ApplicationDraft[F]) => void
}
