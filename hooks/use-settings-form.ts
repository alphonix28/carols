"use client"

import { startTransition, useActionState } from "react"

import type { SettingsFormState } from "@/lib/actions/settings"

type SettingsAction = (previous: SettingsFormState, formData: FormData) => Promise<SettingsFormState>

const idle: SettingsFormState = { status: "idle" }

export function useSettingsForm(action: SettingsAction) {
  const [state, formAction, isPending] = useActionState(action, idle)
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
