import { PlusIcon } from "lucide-react"

import { FormSheet } from "@/components/shared/form-sheet"
import { RecordPaymentForm, type PaymentTenant } from "@/components/payments/record-payment-form"

export type RecordPaymentSheetProps = {
  tenants: PaymentTenant[]
  today: string
  className?: string
}

// Used from the dashboard and the rent roll, so both record payments the same way.
export function RecordPaymentSheet({ tenants, today, className }: RecordPaymentSheetProps) {
  return (
    <FormSheet
      triggerClassName={className}
      trigger={
        <>
          <PlusIcon data-icon="inline-start" />
          Record payment
        </>
      }
      title="Record payment"
      description="For rent paid in cash, by bank, or by M-Pesa that did not match a unit."
    >
      <RecordPaymentForm tenants={tenants} today={today} />
    </FormSheet>
  )
}
