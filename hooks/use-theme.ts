"use client"

import { useCallback, useSyncExternalStore } from "react"

import { THEME_STORAGE_KEY, isThemePreference, type ThemePreference } from "@/lib/theme"

const DARK_QUERY = "(prefers-color-scheme: dark)"
const listeners = new Set<() => void>()

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemePreference(stored) ? stored : "system"
  } catch {
    // Private mode on some Android browsers blocks storage; fall back to the phone setting.
    return "system"
  }
}

function applyPreference(preference: ThemePreference) {
  const dark = preference === "dark" || (preference === "system" && matchMedia(DARK_QUERY).matches)
  const root = document.documentElement
  root.classList.toggle("dark", dark)
  root.style.colorScheme = dark ? "dark" : "light"
}

function notify() {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const media = matchMedia(DARK_QUERY)
  const onSystemChange = () => {
    if (readPreference() === "system") applyPreference("system")
  }
  // Another tab changed the setting.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) return
    applyPreference(readPreference())
    notify()
  }
  media.addEventListener("change", onSystemChange)
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    media.removeEventListener("change", onSystemChange)
    window.removeEventListener("storage", onStorage)
  }
}

const getServerSnapshot = (): ThemePreference => "system"

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readPreference, getServerSnapshot)

  const setTheme = useCallback((next: ThemePreference) => {
    try {
      if (next === "system") localStorage.removeItem(THEME_STORAGE_KEY)
      else localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Still switch for this visit even if the choice cannot be saved.
    }
    applyPreference(next)
    notify()
  }, [])

  return { theme, setTheme }
}
