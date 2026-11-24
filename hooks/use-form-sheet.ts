"use client"

import { createContext, use } from "react"

export type FormSheetContextValue = {
  close: () => void
}

export const FormSheetContext = createContext<FormSheetContextValue | null>(null)

/** Lets a form inside a FormSheet close it once the work is done. */
export function useFormSheet(): FormSheetContextValue {
  const value = use(FormSheetContext)
  if (!value) throw new Error("useFormSheet must be used inside a FormSheet")
  return value
}
