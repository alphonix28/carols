import { CircleCheckIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export type RepairReportedNoticeProps = Omit<React.ComponentProps<typeof Alert>, "children">

export function RepairReportedNotice(props: RepairReportedNoticeProps) {
  return (
    <Alert {...props}>
      <CircleCheckIcon className="text-success" />
      <AlertTitle>Repair reported</AlertTitle>
      <AlertDescription>
        Your landlord has it. You will get an SMS when a fixer is booked.
      </AlertDescription>
    </Alert>
  )
}
