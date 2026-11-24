// Drafts live only on the applicant's phone until they submit, so a dropped
// connection or a closed tab never loses what they typed. Storage can be blocked
// (private mode, full disk), so every call fails quietly.

import { emptyApplicationDraft, type ApplicationDraft } from "@/lib/validations/application"

export type SavedApplicationDraft = {
  draft: ApplicationDraft
  step: number
  savedAt: string
}

const keyFor = (unitCode: string) => `carols:application:${unitCode}`

export function readDraftRaw(unitCode: string): string | null {
  try {
    return window.localStorage.getItem(keyFor(unitCode))
  } catch {
    return null
  }
}

export function parseDraft(raw: string | null): SavedApplicationDraft | null {
  if (!raw) return null
  try {
    const saved = JSON.parse(raw) as SavedApplicationDraft
    return { ...saved, draft: { ...emptyApplicationDraft, ...saved.draft } }
  } catch {
    return null
  }
}

export function writeDraft(unitCode: string, draft: ApplicationDraft, step: number) {
  try {
    const saved: SavedApplicationDraft = { draft, step, savedAt: new Date().toISOString() }
    window.localStorage.setItem(keyFor(unitCode), JSON.stringify(saved))
  } catch {
    // Not fatal: the form still works, it just will not survive a reload.
  }
}

export function clearDraft(unitCode: string) {
  try {
    window.localStorage.removeItem(keyFor(unitCode))
  } catch {
    // Nothing to clean up if storage is unavailable.
  }
}

export function subscribeToStorage(onChange: () => void) {
  window.addEventListener("storage", onChange)
  return () => window.removeEventListener("storage", onChange)
}
