import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatDate } from "@/lib/format"
import type { Notice } from "@/lib/types"
import { cn } from "@/lib/utils"

export type NoticeCardProps = React.ComponentProps<typeof Card> & {
  notice: Notice
  /** Where "All notices" goes. Leave out when the card already sits in the full list. */
  href?: string
}

export function NoticeCard({ notice, href, className, ...props }: NoticeCardProps) {
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardDescription>
          <time dateTime={notice.postedAt}>Notice from your landlord, {formatDate(notice.postedAt)}</time>
        </CardDescription>
        <CardTitle>
          <h2>{notice.title}</h2>
        </CardTitle>
        {href ? (
          <CardAction>
            <Link href={href} className={cn(buttonVariants({ variant: "link" }), "h-10 px-0")}>
              All notices
            </Link>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{notice.body}</p>
      </CardContent>
    </Card>
  )
}
