import { CheckIcon } from "lucide-react"

import { formatDate } from "@/lib/format"
import type { MaintenanceRequest, MaintenanceStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

type Stage = { status: MaintenanceStatus; label: string; detail: string | null }

const order: MaintenanceStatus[] = ["new", "scheduled", "in_progress", "completed"]

function stagesFor(repair: MaintenanceRequest): Stage[] {
  const fixer = repair.fixer ? `${repair.fixer.name} (${repair.fixer.trade.toLowerCase()})` : null
  return [
    { status: "new", label: "Reported", detail: formatDate(repair.reportedAt, "long") },
    {
      status: "scheduled",
      label: "Fixer booked",
      detail: repair.scheduledFor
        ? [fixer, `coming ${formatDate(repair.scheduledFor, "long")}`].filter(Boolean).join(", ")
        : "Your landlord will book someone and you will get an SMS",
    },
    { status: "in_progress", label: "Being fixed", detail: null },
    { status: "completed", label: "Fixed", detail: repair.completedAt ? formatDate(repair.completedAt, "long") : null },
  ]
}

export type RepairTimelineProps = React.ComponentProps<"ol"> & {
  repair: MaintenanceRequest
}

// The steps really are a sequence, so they are an ordered list with the current one marked.
export function RepairTimeline({ repair, className, ...props }: RepairTimelineProps) {
  const reached = order.indexOf(repair.status)
  return (
    <ol className={cn("flex flex-col", className)} {...props}>
      {stagesFor(repair).map((stage, index) => {
        const done = index < reached || repair.status === "completed"
        const current = index === reached && !done
        const last = index === order.length - 1
        return (
          <li key={stage.status} className="relative flex gap-3 pb-5 last:pb-0" aria-current={current ? "step" : undefined}>
            {last ? null : (
              <span
                aria-hidden
                className={cn("absolute top-6 bottom-0 left-2.75 w-0.5", done ? "bg-success" : "bg-border")}
              />
            )}
            <span
              aria-hidden
              className={cn(
                "relative flex size-6 shrink-0 items-center justify-center rounded-full border-2",
                done && "border-success bg-success text-success-foreground",
                current && "border-primary bg-card",
                !done && !current && "border-border bg-card"
              )}
            >
              {done ? <CheckIcon className="size-3.5" strokeWidth={3} /> : null}
              {current ? <span className="size-2 rounded-full bg-primary" /> : null}
            </span>
            <div className="flex min-w-0 flex-col gap-0.5 pt-0.5">
              <p className={cn("text-sm font-medium", !done && !current && "text-muted-foreground")}>
                {stage.label}
                <span className="sr-only">{done ? ", done" : current ? ", now" : ", not yet"}</span>
              </p>
              {stage.detail && (done || current || (stage.status === "scheduled" && reached === 0)) ? (
                <p className="text-sm text-muted-foreground">{stage.detail}</p>
              ) : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
