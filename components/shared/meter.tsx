import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// The unfilled track is a light step of the fill's own colour, so the whole bar
// reads as one measure.
const trackVariants = cva("overflow-hidden rounded-full", {
  variants: {
    tone: { primary: "bg-primary/12", owed: "bg-muted", warning: "bg-warning/12" },
    size: { sm: "h-1.5", md: "h-2" },
  },
  defaultVariants: { tone: "primary", size: "sm" },
})

const fillVariants = cva("h-full rounded-full", {
  variants: {
    tone: { primary: "bg-primary", owed: "bg-destructive", warning: "bg-warning" },
  },
  defaultVariants: { tone: "primary" },
})

export type MeterProps = React.ComponentProps<"div"> &
  VariantProps<typeof trackVariants> & {
    /** 0 to 1. */
    value: number
    /** Leave out to hide the meter from screen readers when nearby text already says the number. */
    label?: string
  }

export function Meter({ value, label, tone, size, className, ...props }: MeterProps) {
  const clamped = Math.max(0, Math.min(value, 1))
  const a11y = label
    ? {
        role: "meter",
        "aria-label": label,
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": Math.round(clamped * 100),
      }
    : { "aria-hidden": true }
  return (
    <div className={cn(trackVariants({ tone, size }), className)} {...a11y} {...props}>
      {clamped > 0 ? <div className={fillVariants({ tone })} style={{ width: `${clamped * 100}%` }} /> : null}
    </div>
  )
}
