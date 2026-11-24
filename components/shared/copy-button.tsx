"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export type CopyButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & {
  value: string
  label: string
}

export function CopyButton({ value, label, variant = "outline", size = "sm", ...props }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Some older Android browsers block clipboard access; the number stays visible to type.
    }
  }

  return (
    <Button type="button" variant={variant} size={size} onClick={copy} {...props}>
      {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      <span className="sr-only"> {label}</span>
    </Button>
  )
}
