"use client"

import { useEffect } from "react"

// Only in production builds: in development the worker would serve old build
// files and hide changes.
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return

    const url = `/sw.js?build=${process.env.NEXT_PUBLIC_BUILD_ID}`
    navigator.serviceWorker.register(url, { scope: "/", updateViaCache: "none" }).catch(() => {
      // The app works without it, just not offline.
    })
  }, [])

  return null
}
