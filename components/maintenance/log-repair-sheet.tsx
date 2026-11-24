import { PlusIcon } from "lucide-react"

import { FormSheet } from "@/components/shared/form-sheet"
import { LogRepairForm, type LogRepairFormProps } from "@/components/maintenance/log-repair-form"

export type LogRepairSheetProps = LogRepairFormProps & {
  className?: string
}

export function LogRepairSheet({ className, ...formProps }: LogRepairSheetProps) {
  return (
    <FormSheet
      triggerClassName={className}
      trigger={
        <>
          <PlusIcon data-icon="inline-start" />
          Log a repair
        </>
      }
      title="Log a repair"
      description="For a problem a tenant called about, or one the caretaker found."
    >
      <LogRepairForm {...formProps} />
    </FormSheet>
  )
}
