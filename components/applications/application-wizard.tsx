"use client"

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, useTransition } from "react"
import { ArrowLeftIcon } from "lucide-react"
import type { z } from "zod"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { ApplicationSubmitted } from "@/components/applications/application-submitted"
import { ResumeDraftNotice } from "@/components/applications/resume-draft-notice"
import { StepAbout } from "@/components/applications/step-about"
import { StepDocuments } from "@/components/applications/step-documents"
import { StepIncome } from "@/components/applications/step-income"
import { StepMoveIn } from "@/components/applications/step-move-in"
import { StepNextOfKin } from "@/components/applications/step-next-of-kin"
import type {
  ApplicationFileErrors,
  ApplicationFiles,
  StepProps,
} from "@/components/applications/step-props"
import { StepResidence } from "@/components/applications/step-residence"
import { StepReview } from "@/components/applications/step-review"
import { UnitSummary } from "@/components/applications/unit-summary"
import { WizardProgress } from "@/components/applications/wizard-progress"
import { submitApplication } from "@/lib/actions/applications"
import {
  clearDraft,
  parseDraft,
  readDraftRaw,
  subscribeToStorage,
  writeDraft,
} from "@/lib/application-draft-storage"
import { formatPhone } from "@/lib/format"
import type { VacantUnit } from "@/lib/types"
import { cn } from "@/lib/utils"
import {
  aboutSchema,
  applicationSchema,
  consentSchema,
  emptyApplicationDraft,
  incomeSchema,
  kinSchema,
  moveInSchema,
  residenceSchema,
  validateDraft,
  type ApplicationDraft,
  type ApplicationErrors,
  type ApplicationField,
} from "@/lib/validations/application"

type Step = {
  title: string
  description: string
  schema: z.ZodObject | null
}

const steps: Step[] = [
  { title: "Moving in", description: "When you want the unit and who will live there.", schema: moveInSchema },
  { title: "About you", description: "The details on your ID, and how to reach you.", schema: aboutSchema },
  { title: "Where you live now", description: "So the landlord knows where you are coming from.", schema: residenceSchema },
  { title: "Your income", description: "Landlords check that the rent fits what you earn.", schema: incomeSchema },
  { title: "Next of kin", description: "Someone to call in an emergency.", schema: kinSchema },
  { title: "Documents", description: "Clear photos are fine. Make sure all the text can be read.", schema: null },
  { title: "Check and send", description: "Look over your answers, then send them to the landlord.", schema: consentSchema },
]

const lastStep = steps.length - 1
const documentsStep = steps.findIndex((s) => s.schema === null)

function stepForField(field: ApplicationField): number {
  const index = steps.findIndex((s) => s.schema && field in s.schema.shape)
  return index === -1 ? 0 : index
}

const emptyFiles: ApplicationFiles = { idFront: null, idBack: null, incomeProof: null }

export type ApplicationWizardProps = React.ComponentProps<"div"> & {
  unit: VacantUnit
}

export function ApplicationWizard({ unit, className, ...props }: ApplicationWizardProps) {
  const [draft, setDraft] = useState<ApplicationDraft>(emptyApplicationDraft)
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<ApplicationErrors>({})
  const [files, setFiles] = useState<ApplicationFiles>(emptyFiles)
  const [fileErrors, setFileErrors] = useState<ApplicationFileErrors>({})
  const [started, setStarted] = useState(false)
  const [returnToReview, setReturnToReview] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [reference, setReference] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Read on the client only, so the server and first paint always agree.
  const savedRaw = useSyncExternalStore(
    subscribeToStorage,
    () => readDraftRaw(unit.unitCode),
    () => null
  )
  const saved = useMemo(() => parseDraft(savedRaw), [savedRaw])

  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    // Moving to a new step: start at the top and tell screen readers where they are.
    window.scrollTo({ top: 0 })
    headingRef.current?.focus()
  }, [step, reference])

  const update: StepProps["update"] = (field, value) => {
    const next = { ...draft, [field]: value }
    setDraft(next)
    setStarted(true)
    setErrors((current) => ({ ...current, [field]: undefined }))
    writeDraft(unit.unitCode, next, step)
  }

  function updateFile(field: keyof ApplicationFiles, file: File | null) {
    setFiles((current) => ({ ...current, [field]: file }))
    setFileErrors((current) => ({ ...current, [field]: undefined }))
  }

  function goTo(next: number) {
    setStep(next)
    setErrors({})
    setFormError(null)
    writeDraft(unit.unitCode, draft, next)
  }

  function focusFirstError(fields: string[]) {
    const first = fields[0]
    if (first) document.getElementById(first)?.focus()
  }

  function validateDocuments(): ApplicationFileErrors {
    const missing: ApplicationFileErrors = {}
    if (!files.idFront) missing.idFront = "Add a photo of your ID"
    if (!files.idBack && draft.idType !== "passport") missing.idBack = "Add a photo of the back of your ID"
    if (!files.incomeProof) missing.incomeProof = "Add a pay slip or statement"
    return missing
  }

  function handleNext() {
    if (step === documentsStep) {
      const missing = validateDocuments()
      if (Object.keys(missing).length > 0) {
        setFileErrors(missing)
        focusFirstError(Object.keys(missing))
        return
      }
    } else {
      const stepErrors = validateDraft(steps[step].schema!, draft)
      if (Object.keys(stepErrors).length > 0) {
        setErrors(stepErrors)
        focusFirstError(Object.keys(stepErrors))
        return
      }
    }
    if (returnToReview) {
      setReturnToReview(false)
      goTo(lastStep)
    } else {
      goTo(step + 1)
    }
  }

  function handleSubmit() {
    const allErrors = validateDraft(applicationSchema, { ...draft, unitCode: unit.unitCode })
    const missingFiles = validateDocuments()
    const firstBadField = Object.keys(allErrors)[0] as ApplicationField | undefined

    if (firstBadField && stepForField(firstBadField) !== lastStep) {
      setStep(stepForField(firstBadField))
      setErrors(allErrors)
      return
    }
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors)
      focusFirstError(Object.keys(allErrors))
      return
    }
    if (Object.keys(missingFiles).length > 0) {
      setStep(documentsStep)
      setFileErrors(missingFiles)
      return
    }

    startTransition(async () => {
      try {
        const result = await submitApplication({ ...draft, unitCode: unit.unitCode })
        if (result.ok) {
          clearDraft(unit.unitCode)
          setReference(result.reference)
          return
        }
        setFormError(result.message)
        setErrors(result.errors)
        const field = Object.keys(result.errors)[0] as ApplicationField | undefined
        if (field) setStep(stepForField(field))
      } catch {
        // Usually a dropped connection. The answers are still in the form and on the phone.
        setFormError("We could not send your application. Check your internet connection and try again.")
      }
    })
  }

  if (reference) {
    return (
      <ApplicationSubmitted
        reference={reference}
        phone={formatPhone(draft.phone)}
        unitCode={unit.unitCode}
        className={className}
      />
    )
  }

  const current = steps[step]
  const stepProps: StepProps = { unit, draft, errors, update }
  const isLast = step === lastStep

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <WizardProgress current={step + 1} total={steps.length} nextTitle={steps[step + 1]?.title} />

      {step === 0 && !started && saved ? (
        <ResumeDraftNotice
          savedAt={saved.savedAt}
          onResume={() => {
            setDraft(saved.draft)
            setStep(Math.min(saved.step, lastStep))
            setStarted(true)
          }}
          onStartAgain={() => {
            clearDraft(unit.unitCode)
            setStarted(true)
          }}
        />
      ) : null}

      <div className="flex flex-col gap-1">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-2xl font-semibold tracking-tight text-primary outline-none"
        >
          {current.title}
        </h1>
        <p className="text-sm text-muted-foreground">{current.description}</p>
      </div>

      {step === 0 ? <UnitSummary unit={unit} /> : null}

      {formError ? (
        <Alert variant="destructive">
          <AlertTitle>Not sent yet</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      ) : null}

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (isLast) handleSubmit()
          else handleNext()
        }}
        className="flex flex-col gap-8"
      >
        {step === 0 ? <StepMoveIn {...stepProps} /> : null}
        {step === 1 ? <StepAbout {...stepProps} /> : null}
        {step === 2 ? <StepResidence {...stepProps} /> : null}
        {step === 3 ? <StepIncome {...stepProps} /> : null}
        {step === 4 ? <StepNextOfKin {...stepProps} /> : null}
        {step === documentsStep ? (
          <StepDocuments draft={draft} files={files} fileErrors={fileErrors} updateFile={updateFile} />
        ) : null}
        {isLast ? (
          <StepReview
            {...stepProps}
            files={files}
            onEditStep={(target) => {
              setReturnToReview(true)
              goTo(target)
            }}
          />
        ) : null}

        <div className="sticky bottom-0 -mx-4 flex gap-3 border-t bg-background px-4 py-3 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
          {step > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="h-12"
              onClick={() => goTo(step - 1)}
              disabled={isPending}
            >
              <ArrowLeftIcon data-icon="inline-start" />
              Back
            </Button>
          ) : null}
          <Button type="submit" size="lg" className="h-12 flex-1 text-base" disabled={isPending}>
            {isPending ? <Spinner data-icon="inline-start" /> : null}
            {isLast
              ? isPending
                ? "Sending"
                : "Send application"
              : returnToReview
                ? "Save and go back to check"
                : "Next"}
          </Button>
        </div>
      </form>

      {step === 0 ? (
        <p className="text-xs text-muted-foreground">
          Your answers are saved on this phone as you go. Only the landlord of {unit.unitCode} sees
          them once you send.
        </p>
      ) : null}
    </div>
  )
}
