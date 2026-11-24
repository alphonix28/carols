import { CheckIcon } from "lucide-react"

import { DetailCard } from "@/components/shared/detail-card"
import { formatDate } from "@/lib/format"
import type { MaintenanceRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

export type RequestTimelineProps = Omit<React.ComponentProps<typeof DetailCard>, "title" | "children"> & {
  request: Pick<MaintenanceRequest, "status" | "reportedAt" | "fixer" | "scheduledFor" | "completedAt">
}

type Step = { label: string; detail: string | null; done: boolean }

function stepsFor(request: RequestTimelineProps["request"]): Step[] {
  const started = request.status === "in_progress" || request.status === "completed"
  const fixed = request.status === "completed"
  return [
    { label: "Reported", detail: formatDate(request.reportedAt, "long"), done: true },
    {
      label: "Fixer booked",
      detail:
        request.fixer && request.scheduledFor
          ? `${request.fixer.name}, for ${formatDate(request.scheduledFor, "long")}`
          : request.fixer
            ? request.fixer.name
            : null,
      done: request.fixer !== null,
    },
    {
      label: "Work started",
      detail: started && request.scheduledFor ? formatDate(request.scheduledFor, "long") : null,
      done: started,
    },
    {
      label: "Fixed",
      detail: fixed && request.completedAt ? formatDate(request.completedAt, "long") : null,
      done: fixed,
    },
  ]
}

// The four stages every repair goes through, so "where is this at?" needs no phone call.
export function RequestTimeline({ request, ...props }: RequestTimelineProps) {
  const steps = stepsFor(request)
  const current = steps.findIndex((step) => !step.done)

  return (
    <DetailCard title="Progress" {...props}>
      <ol className="flex flex-col text-sm">
        {steps.map((step, i) => {
          const isCurrent = i === current
          const last = i === steps.length - 1
          return (
            <li
              key={step.label}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex gap-3 pb-4 last:pb-0"
            >
              {last ? null : (
                <span
                  aria-hidden
                  className={cn("absolute top-5 bottom-0 left-2.5 w-px", step.done ? "bg-primary" : "bg-border")}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "relative flex size-5 shrink-0 items-center justify-center rounded-full border",
                  step.done && "border-primary bg-primary text-primary-foreground",
                  isCurrent && "border-primary bg-background",
                  !step.done && !isCurrent && "bg-background"
                )}
              >
                {step.done ? <CheckIcon className="size-3" /> : null}
                {isCurrent ? <span className="size-2 rounded-full bg-primary" /> : null}
              </span>
              <div className="flex min-w-0 flex-col">
                <span className={cn("font-medium", !step.done && !isCurrent && "text-muted-foreground")}>
                  {step.label}
                  <span className="sr-only">{step.done ? ", done" : isCurrent ? ", next" : ", not yet"}</span>
                </span>
                {step.detail ? (
                  <span className="text-xs text-muted-foreground">{step.detail}</span>
                ) : isCurrent ? (
                  <span className="text-xs text-muted-foreground">Waiting on this</span>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </DetailCard>
  )
}
