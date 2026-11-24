import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { FormState } from "@/lib/form-state"
import { cn } from "@/lib/utils"

export type FormSubmitProps = React.ComponentProps<"div"> & {
  state: FormState
  isPending: boolean
  label: string
  pendingLabel: string
}

// Field errors sit under their fields. Only a problem with no field to point at shows here,
// next to the button, so it is seen before trying again.
export function FormSubmit({ state, isPending, label, pendingLabel, className, ...props }: FormSubmitProps) {
  const formError = state.status === "error" && Object.keys(state.errors).length === 0 ? state.message : null
  return (
    <div className={cn("flex flex-col gap-3", className)} {...props}>
      <div aria-live="polite">
        {formError ? (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}
      </div>
      <Button type="submit" size="lg" className="h-12 text-base" disabled={isPending}>
        {isPending ? <Spinner data-icon="inline-start" /> : null}
        {isPending ? pendingLabel : label}
      </Button>
    </div>
  )
}
