"use client"

import { RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export type ReloadButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick">

export function ReloadButton({ children = "Try again", ...props }: ReloadButtonProps) {
  return (
    <Button onClick={() => window.location.reload()} {...props}>
      <RotateCwIcon aria-hidden />
      {children}
    </Button>
  )
}
