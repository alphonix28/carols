"use client"

import { useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

export type StepHeadingProps = React.ComponentProps<"h2">

// Each step of a flow replaces the last one in place. Moving focus to the new
// heading tells screen reader users the screen changed and where they are.
export function StepHeading({ className, ...props }: StepHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return (
    <h2
      ref={ref}
      tabIndex={-1}
      className={cn("font-heading text-base font-semibold outline-none", className)}
      {...props}
    />
  )
}
