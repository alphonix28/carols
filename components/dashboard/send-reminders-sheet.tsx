import { SendIcon } from "lucide-react"

import { FormSheet } from "@/components/shared/form-sheet"
import { SendRemindersForm, type SendRemindersFormProps } from "@/components/dashboard/send-reminders-form"

export type SendRemindersSheetProps = SendRemindersFormProps & {
  /** The trigger button text. */
  label?: string
  className?: string
}

export function SendRemindersSheet({ label = "Send reminders", className, ...formProps }: SendRemindersSheetProps) {
  return (
    <FormSheet
      triggerVariant="outline"
      triggerClassName={className}
      trigger={
        <>
          <SendIcon data-icon="inline-start" />
          {label}
        </>
      }
      title="Send rent reminders"
      description="An SMS to every tenant who still owes rent this month."
    >
      <SendRemindersForm {...formProps} />
    </FormSheet>
  )
}
