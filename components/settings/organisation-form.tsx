"use client"

import { useState } from "react"

import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import { SettingsFormFooter } from "@/components/settings/settings-form-footer"
import { SettingsSection } from "@/components/settings/settings-section"
import { useSettingsForm } from "@/hooks/use-settings-form"
import { saveOrganisation } from "@/lib/actions/settings"
import { kenyanCounties } from "@/lib/data/kenyan-counties"
import type { OrganisationSettings } from "@/lib/settings"

export type OrganisationFormProps = {
  settings: OrganisationSettings
}

export function OrganisationForm({ settings }: OrganisationFormProps) {
  const { state, errors, isPending, onSubmit } = useSettingsForm(saveOrganisation)
  const [values, setValues] = useState(settings)
  const set = (key: keyof OrganisationSettings) => (value: string) => setValues((v) => ({ ...v, [key]: value }))

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col">
      <SettingsSection
        title="Business details"
        description="Shown on receipts, invoices and the tenant's payment page."
      >
        <TextField id="name" label="Business name" autoComplete="organization" value={values.name} onValueChange={set("name")} error={errors.name} />
        <TextField
          id="kraPin"
          label="KRA PIN"
          description="Printed on receipts so tenants and KRA can match them to you."
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="P051234567X"
          value={values.kraPin}
          onValueChange={set("kraPin")}
          error={errors.kraPin}
        />
      </SettingsSection>

      <SettingsSection title="Contact" description="Where tenants call or write when they have a question.">
        <TextField
          id="phone"
          label="Phone number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0712 345 678"
          value={values.phone}
          onValueChange={set("phone")}
          error={errors.phone}
        />
        <TextField
          id="email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={values.email}
          onValueChange={set("email")}
          error={errors.email}
        />
        <SelectField
          id="county"
          label="County"
          autoComplete="address-level1"
          value={values.county}
          onValueChange={set("county")}
          options={kenyanCounties}
          error={errors.county}
        />
        <TextField
          id="address"
          label="Office or street"
          autoComplete="street-address"
          value={values.address}
          onValueChange={set("address")}
          error={errors.address}
        />
      </SettingsSection>

      <SettingsSection title="Money and time" description="Fixed for now. Every amount is in shillings and every date in Nairobi time.">
        <DetailList>
          <DetailRow term="Currency">Kenya shilling (KES)</DetailRow>
          <DetailRow term="Time zone">Africa/Nairobi</DetailRow>
        </DetailList>
      </SettingsSection>

      <SettingsFormFooter state={state} isPending={isPending} label="Save details" pendingLabel="Saving" />
    </form>
  )
}
