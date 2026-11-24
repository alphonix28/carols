import Link from "next/link"
import { PlusIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { RepairList } from "@/components/tenant/repair-list"
import type { MaintenanceRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

export type RepairsCardProps = React.ComponentProps<typeof Card> & {
  /** Open repairs only. */
  requests: MaintenanceRequest[]
}

export function RepairsCard({ requests, className, ...props }: RepairsCardProps) {
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardTitle>
          <h2>Repairs</h2>
        </CardTitle>
        <CardDescription>
          {requests.length === 0 ? "Nothing waiting to be fixed" : `${requests.length} waiting to be fixed`}
        </CardDescription>
        <CardAction>
          <Link href="/tenant/repairs" className={cn(buttonVariants({ variant: "link" }), "h-10 px-0")}>
            All repairs
          </Link>
        </CardAction>
      </CardHeader>
      {requests.length > 0 ? (
        <CardContent className="px-0">
          <RepairList repairs={requests} />
        </CardContent>
      ) : null}
      <CardFooter>
        <Link href="/tenant/repairs/new" className={cn(buttonVariants({ variant: "outline" }), "h-10 w-full")}>
          <PlusIcon data-icon="inline-start" />
          Report a repair
        </Link>
      </CardFooter>
    </Card>
  )
}
