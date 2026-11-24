"use client"

import { startTransition, useActionState } from "react"

import { toast } from "@/components/ui/toast"
import type { SettingsFormState } from "@/lib/actions/settings"

type SettingsAction = (previous: SettingsFormState, formData: FormData) => Promise<SettingsFormState>

const idle: SettingsFormState = { status: "idle" }

export function useSettingsForm(action: SettingsAction) {
  // Toast from the action itself rather than an effect, so it fires once per submit.
  const [state, formAction, isPending] = useActionState(async (previous: SettingsFormState, formData: FormData) => {
    const result = await action(previous, formData)
    if (result.status === "saved") {
      toast.add({ title: result.title, description: result.message, type: "success" })
    } else if (result.status === "error") {
      toast.add({ title: "Not saved", description: result.message, type: "error" })
    }
    return result
  }, idle)
  const errors = state.status === "error" ? state.errors : {}

  // Submitting through a transition skips React's automatic form reset, so a failed
  // save keeps what the person typed.
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    startTransition(() => formAction(formData))
  }

  return { state, errors, isPending, onSubmit }
}
