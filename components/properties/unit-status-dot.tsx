import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// A square per unit. Let units are filled, empty units are an outline: an empty
// room reads as an empty box even without colour.
const unitStatusDotVariants = cva("inline-block shrink-0 rounded-xs", {
  variants: {
    status: {
      occupied: "bg-success",
      notice: "bg-warning",
      reserved: "bg-info",
      vacant: "border-2 border-destructive bg-transparent",
      maintenance: "border-2 border-dashed border-muted-foreground bg-transparent",
    },
    size: {
      sm: "size-3",
      md: "size-3.5",
    },
  },
  defaultVariants: { size: "sm" },
})

export type UnitStatusDotProps = React.ComponentProps<"span"> &
  VariantProps<typeof unitStatusDotVariants>

export function UnitStatusDot({ status, size, className, ...props }: UnitStatusDotProps) {
  return <span className={cn(unitStatusDotVariants({ status, size }), className)} {...props} />
}
