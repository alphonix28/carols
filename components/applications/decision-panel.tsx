"use client"

import { startTransition, useActionState, useState } from "react"
import Link from "next/link"
import { CheckCircle2Icon, CircleAlertIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { CheckboxField } from "@/components/shared/checkbox-field"
import { ChoiceField } from "@/components/shared/choice-field"
import { FieldLabelText } from "@/components/shared/field-label-text"
import { SelectField } from "@/components/shared/select-field"
import { decideApplication, type DecideApplicationState } from "@/lib/actions/applications"
import { screeningChecks } from "@/lib/applications"
import type { ScreeningCheckId } from "@/lib/types"
import { declineReasons, type Decision } from "@/lib/validations/decision"
import { cn } from "@/lib/utils"

export type DecisionPanelProps = React.ComponentProps<"section"> & {
  applicationId: string
  firstName: string
  checksDone: ScreeningCheckId[]
}

const initialState: DecideApplicationState = { status: "idle" }

const reasonOptions = Object.entries(declineReasons).map(([value, label]) => ({ value, label }))

const submitLabels: Record<Decision, string> = {
  keep: "Save checks",
  approve: "Approve application",
  decline: "Decline application",
}

export function DecisionPanel({ applicationId, firstName, checksDone, className, ...props }: DecisionPanelProps) {
  // Toast from the action itself rather than an effect, so it fires once per submit.
  const [state, formAction, isPending] = useActionState(
    async (previous: DecideApplicationState, formData: FormData) => {
      const result = await decideApplication(previous, formData)
      if (result.status === "saved") {
        const titles: Record<Decision, string> = {
          keep: "Checks saved",
          approve: `${firstName} approved`,
          decline: `${firstName} declined`,
        }
        toast.add({ title: titles[result.decision], description: result.message, type: "success" })
      } else if (result.status === "error") {
        toast.add({ title: "Not saved", description: result.message, type: "error" })
      }
      return result
    },
    initialState
  )
  const [checks, setChecks] = useState<ScreeningCheckId[]>(checksDone)
  const [decision, setDecision] = useState<Decision>("keep")
  const [reason, setReason] = useState("")
  const [note, setNote] = useState("")

  const errors = state.status === "error" ? state.errors : {}
  const decided = state.status === "saved" && state.decision !== "keep"

  // Submitting through a transition skips React's automatic form reset, so a failed
  // save keeps the reason and note the manager typed.
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(() => formAction(formData))
  }

  function toggleCheck(id: ScreeningCheckId, checked: boolean) {
    setChecks((current) => (checked ? [...current, id] : current.filter((done) => done !== id)))
  }

  if (decided) {
    return (
      <section aria-labelledby="decision-heading" className={cn("flex flex-col gap-3 rounded-xl border bg-card p-4", className)} {...props}>
        <h2 id="decision-heading" className="font-heading font-medium">
          Decision
        </h2>
        <Alert>
          <CheckCircle2Icon />
          <AlertTitle>{state.decision === "approve" ? "Approved" : "Declined"}</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
        <Link href="/applications" className={buttonVariants({ variant: "outline" })}>
          Back to applications
        </Link>
      </section>
    )
  }

  return (
    <section aria-labelledby="decision-heading" className={cn("rounded-xl border bg-card p-4", className)} {...props}>
      <form action={formAction} onSubmit={handleSubmit} className="flex flex-col gap-5">
        <input type="hidden" name="applicationId" value={applicationId} />
        <h2 id="decision-heading" className="font-heading font-medium">
          Checks and decision
        </h2>

        <FieldSet>
          <FieldLegend variant="label">
            Checks done{" "}
            <span className="font-normal text-muted-foreground tabular-nums">
              {checks.length} of {screeningChecks.length}
            </span>
          </FieldLegend>
          <FieldGroup className="gap-3">
            {screeningChecks.map((check) => (
              <CheckboxField
                key={check.id}
                id={`check-${check.id}`}
                name="checks"
                value={check.id}
                checked={checks.includes(check.id)}
                onCheckedChange={(checked) => toggleCheck(check.id, checked)}
                label={check.label}
                description={check.hint}
              />
            ))}
          </FieldGroup>
        </FieldSet>

        <ChoiceField<Decision>
          id="decision"
          name="decision"
          legend="What next"
          value={decision}
          onValueChange={setDecision}
          error={errors.decision}
          options={[
            { value: "keep", label: "Keep checking", description: `${firstName} stays on the list` },
            { value: "approve", label: "Approve", description: `Offer ${firstName} the unit` },
            { value: "decline", label: "Decline", description: "Record the reason" },
          ]}
        />

        {decision === "decline" ? (
          <SelectField
            id="declineReason"
            label="Reason"
            value={reason}
            onValueChange={setReason}
            options={reasonOptions}
            error={errors.declineReason}
            description="Kept on record. Not sent to the applicant unless they ask."
          />
        ) : null}

        <Field data-invalid={errors.note ? true : undefined}>
          <FieldLabel htmlFor="note">
            <FieldLabelText optional={decision !== "decline" || reason !== "other"}>Note</FieldLabelText>
          </FieldLabel>
          <Textarea
            id="note"
            name="note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={1000}
            rows={3}
            aria-invalid={errors.note ? true : undefined}
            aria-describedby={errors.note ? "note-error" : "note-hint"}
          />
          <FieldDescription id="note-hint">Only you and your team see notes.</FieldDescription>
          <FieldError id="note-error">{errors.note}</FieldError>
        </Field>

        {state.status === "error" ? (
          <Alert variant="destructive" aria-live="polite">
            <CircleAlertIcon />
            <AlertTitle>Not saved</AlertTitle>
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="submit"
          disabled={isPending}
          variant={decision === "decline" ? "destructive" : "default"}
          className="h-11 md:h-9"
        >
          {isPending ? <Spinner data-icon="inline-start" /> : null}
          {submitLabels[decision]}
        </Button>
      </form>
    </section>
  )
}
