import { InfoIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { FieldGroup } from "@/components/ui/field"
import { FileField } from "@/components/shared/file-field"
import type {
  ApplicationFileErrors,
  ApplicationFiles,
  StepProps,
} from "@/components/applications/step-props"

export type StepDocumentsProps = Pick<StepProps, "draft"> & {
  files: ApplicationFiles
  fileErrors: ApplicationFileErrors
  updateFile: (field: keyof ApplicationFiles, file: File | null) => void
}

const incomeProofHint = {
  "": "A recent pay slip, or an M-Pesa or bank statement for the last 3 months.",
  employed: "Your latest pay slip, or a bank statement for the last 3 months.",
  self_employed: "An M-Pesa or bank statement for the last 3 months.",
  other: "A statement or letter that shows this income.",
}

export function StepDocuments({ draft, files, fileErrors, updateFile }: StepDocumentsProps) {
  const isPassport = draft.idType === "passport"
  return (
    <FieldGroup>
      <FileField
        id="idFront"
        label={isPassport ? "Passport photo page" : "Front of your ID"}
        file={files.idFront}
        onFileChange={(file) => updateFile("idFront", file)}
        error={fileErrors.idFront}
        accept="image/*"
      />
      {isPassport ? null : (
        <FileField
          id="idBack"
          label="Back of your ID"
          file={files.idBack}
          onFileChange={(file) => updateFile("idBack", file)}
          error={fileErrors.idBack}
          accept="image/*"
        />
      )}
      <FileField
        id="incomeProof"
        label="Proof of income"
        description={`${incomeProofHint[draft.incomeSource]} M-Pesa statements from the app are fine.`}
        file={files.incomeProof}
        onFileChange={(file) => updateFile("incomeProof", file)}
        error={fileErrors.incomeProof}
      />
      <Alert>
        <InfoIcon />
        <AlertDescription>
          Photos are not kept if you leave this page. If you come back later, add them again.
        </AlertDescription>
      </Alert>
    </FieldGroup>
  )
}
