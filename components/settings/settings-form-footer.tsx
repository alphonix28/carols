import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import type { SettingsFormState } from "@/lib/actions/settings"
import { cn } from "@/lib/utils"

export type SettingsFormFooterProps = React.ComponentProps<"div"> & {
  state: SettingsFormState
  isPending: boolean
  label: string
  pendingLabel: string
}

// Success shows as a toast from useSettingsForm. The error stays here, next to the button,
// so it is still on screen after the toast closes.
export function SettingsFormFooter({ state, isPending, label, pendingLabel, className, ...props }: SettingsFormFooterProps) {
  return (
    <div className={cn("flex flex-col gap-3 border-t pt-5 md:pl-64", className)} {...props}>
      <div aria-live="polite">
        {state.status === "error" ? (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        ) : null}
      </div>
      <Button type="submit" size="lg" className="h-11 w-full sm:w-fit" disabled={isPending}>
        {isPending ? <Spinner data-icon="inline-start" /> : null}
        {isPending ? pendingLabel : label}
      </Button>
    </div>
  )
}
