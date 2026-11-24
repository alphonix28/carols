import { cn } from "@/lib/utils"

export type RulePreviewProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: string
}

// Shows a setting as the landlord or tenant will meet it, so a wrong rule is caught before saving.
export function RulePreview({ title, className, children, ...props }: RulePreviewProps) {
  return (
    <div aria-live="polite" className={cn("flex flex-col gap-1.5 rounded-lg bg-muted/60 p-3 text-sm", className)} {...props}>
      <p className="text-muted-foreground">{title}</p>
      {children}
    </div>
  )
}
