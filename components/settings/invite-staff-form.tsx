"use client"

import { useState } from "react"

import { FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field"
import { CheckboxField } from "@/components/shared/checkbox-field"
import { ChoiceField } from "@/components/shared/choice-field"
import { TextField } from "@/components/shared/text-field"
import { SettingsFormFooter } from "@/components/settings/settings-form-footer"
import { SettingsSection } from "@/components/settings/settings-section"
import { useSettingsForm } from "@/hooks/use-settings-form"
import { inviteStaff } from "@/lib/actions/settings"
import { staffRoleDescriptions, staffRoleLabels, staffRoles, type PropertyOption, type StaffRole } from "@/lib/settings"

export type InviteStaffFormProps = {
  properties: PropertyOption[]
}

// Owners are not invited here: handing over ownership is a separate, deliberate step.
const invitableRoles = staffRoles.filter((role) => role !== "owner")

export function InviteStaffForm({ properties }: InviteStaffFormProps) {
  const { state, errors, isPending, onSubmit } = useSettingsForm(inviteStaff)
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [role, setRole] = useState<StaffRole | "">("")
  const [propertyIds, setPropertyIds] = useState<string[]>([])

  function toggleProperty(id: string, checked: boolean) {
    setPropertyIds((current) => (checked ? [...current, id] : current.filter((p) => p !== id)))
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col">
      <SettingsSection title="Invite someone" description="They get an SMS with a link to sign in. No password to remember.">
        <TextField id="name" label="Full name" autoComplete="off" value={name} onValueChange={setName} error={errors.name} />
        <TextField
          id="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="0712 345 678"
          value={phone}
          onValueChange={setPhone}
          error={errors.phone}
        />
        <ChoiceField
          id="role"
          name="role"
          legend="What they can do"
          value={role}
          onValueChange={setRole}
          error={errors.role}
          options={invitableRoles.map((r) => ({
            value: r,
            label: staffRoleLabels[r],
            description: staffRoleDescriptions[r],
          }))}
        />
        {role === "caretaker" ? (
          <FieldSet data-invalid={errors.propertyIds ? true : undefined}>
            <FieldLegend variant="label">Properties they look after</FieldLegend>
            <FieldDescription>They only see tenants and units at these properties.</FieldDescription>
            <FieldGroup className="gap-3">
              {properties.map((property) => (
                <CheckboxField
                  key={property.id}
                  id={`property-${property.id}`}
                  name="propertyIds"
                  value={property.id}
                  checked={propertyIds.includes(property.id)}
                  onCheckedChange={(checked) => toggleProperty(property.id, checked)}
                  label={property.name}
                />
              ))}
            </FieldGroup>
            <FieldError>{errors.propertyIds}</FieldError>
          </FieldSet>
        ) : null}
      </SettingsSection>

      <SettingsFormFooter state={state} isPending={isPending} label="Send invite" pendingLabel="Sending" />
    </form>
  )
}
