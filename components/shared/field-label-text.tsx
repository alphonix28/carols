import { cn } from "@/lib/utils"

export type FieldLabelTextProps = React.ComponentProps<"span"> & {
  optional?: boolean
}

// Marks the optional fields rather than the required ones: most fields are required.
export function FieldLabelText({ optional, className, children, ...props }: FieldLabelTextProps) {
  return (
    <span className={cn(className)} {...props}>
      {children}
      {optional ? <span className="font-normal text-muted-foreground"> (optional)</span> : null}
    </span>
  )
}
