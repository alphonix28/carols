"use client"

import { useState } from "react"

import { ChoiceField } from "@/components/shared/choice-field"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import { AllocationOrderField } from "@/components/settings/allocation-order-field"
import { RulePreview } from "@/components/settings/rule-preview"
import { SettingsFormFooter } from "@/components/settings/settings-form-footer"
import { SettingsSection } from "@/components/settings/settings-section"
import { useSettingsForm } from "@/hooks/use-settings-form"
import { saveBilling } from "@/lib/actions/settings"
import { formatAmount, parseAmount } from "@/lib/format"
import { lateFeeExample, ordinalDay, type BillingSettings, type ChargeKind, type LateFeeKind } from "@/lib/settings"

export type BillingFormProps = {
  settings: BillingSettings
  /** A typical rent from the landlord's own units, so the example reads like a real tenant. */
  exampleRent: number
}

const dueDays = Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: `${ordinalDay(i + 1)} of the month` }))
const graceOptions = [0, 1, 2, 3, 5, 7, 10, 14].map((d) => ({
  value: String(d),
  label: d === 0 ? "No grace period" : `${d} ${d === 1 ? "day" : "days"}`,
}))
const depositOptions = [
  { value: "0", label: "No deposit" },
  { value: "1", label: "1 month's rent" },
  { value: "2", label: "2 months' rent" },
  { value: "3", label: "3 months' rent" },
]

export function BillingForm({ settings, exampleRent }: BillingFormProps) {
  const { state, errors, isPending, onSubmit } = useSettingsForm(saveBilling)
  const [rentDueDay, setRentDueDay] = useState(String(settings.rentDueDay))
  const [graceDays, setGraceDays] = useState(String(settings.graceDays))
  const [lateFeeKind, setLateFeeKind] = useState<LateFeeKind>(settings.lateFeeKind)
  const [lateFeeAmount, setLateFeeAmount] = useState(formatAmount(settings.lateFeeAmount))
  const [lateFeePercent, setLateFeePercent] = useState(String(settings.lateFeePercent))
  const [order, setOrder] = useState<ChargeKind[]>(settings.allocationOrder)
  const [depositMonths, setDepositMonths] = useState(String(settings.depositMonths))
  const [waterRate, setWaterRate] = useState(formatAmount(settings.waterRate))
  const [waterStandingCharge, setWaterStandingCharge] = useState(formatAmount(settings.waterStandingCharge))
  const [garbageFee, setGarbageFee] = useState(formatAmount(settings.garbageFee))
  const [serviceCharge, setServiceCharge] = useState(formatAmount(settings.serviceCharge))

  const example = lateFeeExample(
    {
      ...settings,
      rentDueDay: Number(rentDueDay) || 1,
      graceDays: Number(graceDays) || 0,
      lateFeeKind,
      lateFeeAmount: parseAmount(lateFeeAmount) ?? 0,
      lateFeePercent: Number(lateFeePercent) || 0,
    },
    exampleRent
  )

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col">
      <SettingsSection title="Due date" description="Applies to every lease unless a lease says otherwise.">
        <div className="grid gap-5 sm:grid-cols-2">
          <SelectField
            id="rentDueDay"
            label="Rent is due on the"
            description="Stops at the 28th so every month has the day."
            value={rentDueDay}
            onValueChange={setRentDueDay}
            options={dueDays}
            error={errors.rentDueDay}
          />
          <SelectField
            id="graceDays"
            label="Grace period"
            description="Days after the due date before rent counts as late."
            value={graceDays}
            onValueChange={setGraceDays}
            options={graceOptions}
            error={errors.graceDays}
          />
        </div>
      </SettingsSection>

      <SettingsSection title="Late fee" description="Charged once, the day after the grace period ends.">
        <ChoiceField
          id="lateFeeKind"
          name="lateFeeKind"
          legend="How late fees work"
          value={lateFeeKind}
          onValueChange={setLateFeeKind}
          error={errors.lateFeeKind}
          options={[
            { value: "none", label: "No late fee" },
            { value: "flat", label: "A fixed amount", description: "The same for every unit" },
            { value: "percent", label: "A share of the rent", description: "Bigger units pay more" },
          ]}
        />
        {lateFeeKind === "flat" ? (
          <TextField
            id="lateFeeAmount"
            label="Late fee in KES"
            inputMode="numeric"
            value={lateFeeAmount}
            onValueChange={setLateFeeAmount}
            error={errors.lateFeeAmount}
          />
        ) : (
          <input type="hidden" name="lateFeeAmount" value={lateFeeAmount} />
        )}
        {lateFeeKind === "percent" ? (
          <TextField
            id="lateFeePercent"
            label="Percent of the month's rent"
            inputMode="numeric"
            value={lateFeePercent}
            onValueChange={setLateFeePercent}
            error={errors.lateFeePercent}
          />
        ) : (
          <input type="hidden" name="lateFeePercent" value={lateFeePercent} />
        )}
        <RulePreview title="How this works for a tenant">
          <p>{example}</p>
        </RulePreview>
      </SettingsSection>

      <SettingsSection title="Part payments" description="Most tenants pay in bits. This decides what each bit pays off.">
        <AllocationOrderField name="allocationOrder" value={order} onValueChange={setOrder} error={errors.allocationOrder} />
      </SettingsSection>

      <SettingsSection title="Deposit" description="The default for new leases. You can change it per unit when allocating.">
        <SelectField
          id="depositMonths"
          label="Deposit"
          value={depositMonths}
          onValueChange={setDepositMonths}
          options={depositOptions}
          error={errors.depositMonths}
        />
      </SettingsSection>

      <SettingsSection title="Water" description="Billed from the sub-meter readings the caretaker enters each month.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="waterRate"
            label="KES per unit (m³)"
            inputMode="numeric"
            value={waterRate}
            onValueChange={setWaterRate}
            error={errors.waterRate}
          />
          <TextField
            id="waterStandingCharge"
            label="Standing charge a month"
            description="Enter 0 if there is none."
            inputMode="numeric"
            value={waterStandingCharge}
            onValueChange={setWaterStandingCharge}
            error={errors.waterStandingCharge}
          />
        </div>
      </SettingsSection>

      <SettingsSection title="Other monthly charges" description="Added to every occupied unit's invoice. Enter 0 to leave one off.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            id="garbageFee"
            label="Garbage collection"
            inputMode="numeric"
            value={garbageFee}
            onValueChange={setGarbageFee}
            error={errors.garbageFee}
          />
          <TextField
            id="serviceCharge"
            label="Service charge"
            description="Security, cleaning or shared lights."
            inputMode="numeric"
            value={serviceCharge}
            onValueChange={setServiceCharge}
            error={errors.serviceCharge}
          />
        </div>
      </SettingsSection>

      <SettingsFormFooter state={state} isPending={isPending} label="Save rules" pendingLabel="Saving" />
    </form>
  )
}
