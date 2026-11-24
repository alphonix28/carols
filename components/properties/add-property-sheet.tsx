import { PlusIcon } from "lucide-react"

import { FormSheet } from "@/components/shared/form-sheet"
import { AddPropertyForm } from "@/components/properties/add-property-form"

export type AddPropertySheetProps = {
  className?: string
}

export function AddPropertySheet({ className }: AddPropertySheetProps) {
  return (
    <FormSheet
      triggerClassName={className}
      trigger={
        <>
          <PlusIcon data-icon="inline-start" />
          Add property
        </>
      }
      title="Add property"
      description="A building or compound you collect rent for."
    >
      <AddPropertyForm />
    </FormSheet>
  )
}
