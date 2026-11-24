import { PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { MaintenanceStatusBadge } from "@/components/maintenance/maintenance-status-badge"
import { formatDate } from "@/lib/format"
import type { MaintenanceRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

export type RepairsCardProps = React.ComponentProps<typeof Card> & {
  requests: MaintenanceRequest[]
}

export function RepairsCard({ requests, className, ...props }: RepairsCardProps) {
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>Repairs</CardTitle>
        <CardDescription>
          {requests.length === 0 ? "Nothing reported" : `${requests.length} open`}
        </CardDescription>
      </CardHeader>
      {requests.length > 0 ? (
        <CardContent className="px-0">
          <ul className="divide-y">
            {requests.map((request) => (
              <li key={request.id} className="flex flex-col gap-1.5 px-4 py-2.5">
                <p className="text-sm">{request.title}</p>
                <div className="flex items-center gap-2">
                  <MaintenanceStatusBadge status={request.status} priority={request.priority} />
                  <span className="text-xs text-muted-foreground">
                    Reported {formatDate(request.reportedAt)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      ) : null}
      <CardFooter>
        <Button variant="outline" className="h-10 w-full">
          <PlusIcon data-icon="inline-start" />
          Report a repair
        </Button>
      </CardFooter>
    </Card>
  )
}
