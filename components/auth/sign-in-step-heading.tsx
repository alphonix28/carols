import { cn } from "@/lib/utils"

export type SignInStepHeadingProps = React.ComponentProps<"div"> & {
  title: string
  description: string
}

export function SignInStepHeading({ title, description, className, ...props }: SignInStepHeadingProps) {
  return (
    <div className={cn("flex flex-col gap-1", className)} {...props}>
      <h1 className="font-heading text-xl font-semibold tracking-tight">{title}</h1>
      {/* Announced when the step changes, since the form swaps in place. */}
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {description}
      </p>
    </div>
  )
}
