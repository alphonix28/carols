"use client"

import { startTransition, useActionState } from "react"

import { toast } from "@/components/ui/toast"
import { useFormSheet } from "@/hooks/use-form-sheet"
import { idleForm, type FormState } from "@/lib/form-state"

type SheetFormAction = (previous: FormState, formData: FormData) => Promise<FormState>

/**
 * Runs a server action from a form inside a FormSheet: on success it toasts and closes
 * the sheet, on failure it keeps the sheet open with the errors next to the fields.
 * `prepare` can adjust the form data first, for example to drop a file the action does not need.
 */
export function useSheetForm(action: SheetFormAction, prepare?: (formData: FormData) => void) {
  const { close } = useFormSheet()
  // Toast from the action itself rather than an effect, so it fires once per submit.
  const [state, formAction, isPending] = useActionState(async (previous: FormState, formData: FormData) => {
    const result = await action(previous, formData)
    if (result.status === "saved") {
      toast.add({ title: result.message, description: result.detail, type: "success" })
      close()
    }
    return result
  }, idleForm)
  const errors = state.status === "error" ? state.errors : {}

  // Submitting through a transition skips React's automatic form reset, so a failed
  // submit keeps what the person typed.
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    prepare?.(formData)
    startTransition(() => formAction(formData))
  }

  return { state, errors, isPending, onSubmit }
}
