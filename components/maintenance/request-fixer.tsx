import { MoneyAmount } from "@/components/shared/money-amount"
import { formatDate } from "@/lib/format"
import type { MaintenanceRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

export type RequestFixerProps = React.ComponentProps<"div"> & {
  request: Pick<MaintenanceRequest, "status" | "fixer" | "scheduledFor" | "completedAt" | "cost">
}

function whenText(request: RequestFixerProps["request"]) {
  if (request.status === "completed" && request.completedAt) return `Fixed ${formatDate(request.completedAt)}`
  if (request.status === "in_progress" && request.scheduledFor) return `Started ${formatDate(request.scheduledFor)}`
  if (request.scheduledFor) return `Booked for ${formatDate(request.scheduledFor)}`
  return null
}

// Who is on the job and when, in one place, so "has anyone been sent?" is answered at a glance.
export function RequestFixer({ request, className, ...props }: RequestFixerProps) {
  if (!request.fixer) {
    return (
      <div className={cn("text-sm font-medium text-warning", className)} {...props}>
        Nobody assigned yet
      </div>
    )
  }

  const when = whenText(request)
  return (
    <div className={cn("flex min-w-0 flex-col text-sm", className)} {...props}>
      <span className="truncate">
        {request.fixer.name}
        <span className="text-muted-foreground">, {request.fixer.trade.toLowerCase()}</span>
      </span>
      {when ? (
        <span className="text-xs text-muted-foreground">
          {when}
          {request.cost !== null ? (
            <>
              , <MoneyAmount amount={request.cost} />
            </>
          ) : null}
        </span>
      ) : null}
    </div>
  )
}
