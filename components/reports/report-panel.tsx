import { DownloadIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export type ReportPanelProps = Omit<React.ComponentProps<typeof Card>, "title"> & {
  title: string
  description?: React.ReactNode
  /** Link to the CSV version of what the panel shows. */
  downloadHref?: string
}

export function ReportPanel({ title, description, downloadHref, children, className, ...props }: ReportPanelProps) {
  return (
    <Card className={cn("pb-0", className)} {...props}>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {downloadHref ? (
          <CardAction>
            <a href={downloadHref} download className={buttonVariants({ variant: "outline", size: "sm" })}>
              <DownloadIcon data-icon="inline-start" />
              CSV
              <span className="sr-only">, download {title.toLowerCase()}</span>
            </a>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="border-t px-0">{children}</CardContent>
    </Card>
  )
}
