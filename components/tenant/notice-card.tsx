import {
  Card,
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
}

export function NoticeCard({ notice, className, ...props }: NoticeCardProps) {
  return (
    <Card className={cn(className)} {...props}>
      <CardHeader>
        <CardDescription>Notice from your landlord, {formatDate(notice.postedAt)}</CardDescription>
        <CardTitle>{notice.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">{notice.body}</p>
      </CardContent>
    </Card>
  )
}
