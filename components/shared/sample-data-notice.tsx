import { InfoIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

export type SampleDataNoticeProps = React.ComponentProps<typeof Alert>

export function SampleDataNotice({ className, ...props }: SampleDataNoticeProps) {
  return (
    <Alert className={cn(className)} {...props}>
      <InfoIcon />
      <AlertTitle>You are looking at sample data</AlertTitle>
      <AlertDescription>
        These three properties show how Carols works. They go away when you add your first property.
      </AlertDescription>
    </Alert>
  )
}
