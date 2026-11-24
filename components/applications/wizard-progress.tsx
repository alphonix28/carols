import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

export type WizardProgressProps = React.ComponentProps<"div"> & {
  current: number
  total: number
  nextTitle?: string
}

export function WizardProgress({ current, total, nextTitle, className, ...props }: WizardProgressProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)} {...props}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <p className="font-medium">
          Step {current} of {total}
        </p>
        {nextTitle ? <p className="truncate text-muted-foreground">Next: {nextTitle}</p> : null}
      </div>
      <Progress value={(current / total) * 100} aria-label={`Step ${current} of ${total}`} />
    </div>
  )
}
