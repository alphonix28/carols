export type ThemePreference = "light" | "dark" | "system"

export const THEME_STORAGE_KEY = "carols-theme"

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system"
}

// Runs before first paint from <head>, so a dark-mode visitor never sees a white
// flash while React loads on a slow connection. Kept tiny and dependency free
// because it is inlined into every page.
export const themeInitScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var d=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light"}catch(e){}})()`
