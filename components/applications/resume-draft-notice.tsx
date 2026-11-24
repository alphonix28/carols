import { HistoryIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

export type ResumeDraftNoticeProps = React.ComponentProps<typeof Alert> & {
  savedAt: string
  onResume: () => void
  onStartAgain: () => void
}

export function ResumeDraftNotice({ savedAt, onResume, onStartAgain, className, ...props }: ResumeDraftNoticeProps) {
  return (
    <Alert className={cn(className)} {...props}>
      <HistoryIcon />
      <AlertTitle>You started this application on {formatDate(savedAt)}</AlertTitle>
      <AlertDescription>
        Your answers are saved on this phone.
        <div className="mt-2 flex flex-wrap gap-2">
          <Button type="button" size="sm" className="h-9" onClick={onResume}>
            Continue where I stopped
          </Button>
          <Button type="button" size="sm" variant="ghost" className="h-9" onClick={onStartAgain}>
            Start again
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  )
}
