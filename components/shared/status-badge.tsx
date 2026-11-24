import { cva, type VariantProps } from "class-variance-authority"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

// Colour only backs up the label; the text always says the state on its own.
const statusBadgeVariants = cva("rounded-md", {
  variants: {
    tone: {
      success: "bg-success/12 text-success",
      warning: "bg-warning/12 text-warning",
      danger: "bg-destructive/12 text-destructive",
      info: "bg-info/12 text-info",
      neutral: "bg-muted text-muted-foreground",
    },
  },
  defaultVariants: { tone: "neutral" },
})

export type StatusTone = NonNullable<VariantProps<typeof statusBadgeVariants>["tone"]>

export type StatusBadgeProps = React.ComponentProps<typeof Badge> &
  VariantProps<typeof statusBadgeVariants>

export function StatusBadge({ tone, className, ...props }: StatusBadgeProps) {
  return <Badge className={cn(statusBadgeVariants({ tone }), className)} {...props} />
}
