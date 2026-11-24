"use client"

import { useState } from "react"

import { ChoiceField } from "@/components/shared/choice-field"
import { DetailList, DetailRow } from "@/components/shared/detail-list"
import { MoneyAmount } from "@/components/shared/money-amount"
import { StatusBadge } from "@/components/shared/status-badge"
import { TextField } from "@/components/shared/text-field"
import { RulePreview } from "@/components/settings/rule-preview"
import { SettingsFormFooter } from "@/components/settings/settings-form-footer"
import { SettingsSection } from "@/components/settings/settings-section"
import { useSettingsForm } from "@/hooks/use-settings-form"
import { savePayments } from "@/lib/actions/settings"
import { formatDate } from "@/lib/format"
import type { AccountFormat, CollectionKind, FeeBearer, PaymentSettings } from "@/lib/settings"

export type PaymentsFormProps = {
  settings: PaymentSettings
  /** A real unit code, so the tenant instructions match what they will type. */
  exampleUnit: string
  examplePhone: string
}

export function PaymentsForm({ settings, exampleUnit, examplePhone }: PaymentsFormProps) {
  const { state, errors, isPending, onSubmit } = useSettingsForm(savePayments)
  const [collectionKind, setCollectionKind] = useState<CollectionKind>(settings.collectionKind)
  const [shortcode, setShortcode] = useState(settings.shortcode)
  const [accountFormat, setAccountFormat] = useState<AccountFormat>(settings.accountFormat)
  const [bankName, setBankName] = useState(settings.bankName)
  const [bankAccountName, setBankAccountName] = useState(settings.bankAccountName)
  const [bankAccountNumber, setBankAccountNumber] = useState("")
  const [feeBearer, setFeeBearer] = useState<FeeBearer>(settings.feeBearer)

  const isPaybill = collectionKind === "paybill"
  const kindLabel = isPaybill ? "Paybill" : "Till"

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col">
      <SettingsSection title="M-Pesa" description="Where tenants send rent. Payments here are matched to units on their own.">
        <ChoiceField
          id="collectionKind"
          name="collectionKind"
          legend="Tenants pay through"
          value={collectionKind}
          onValueChange={setCollectionKind}
          error={errors.collectionKind}
          options={[
            { value: "paybill", label: "Paybill", description: "Tenants enter an account number, so payments match to units" },
            { value: "till", label: "Buy Goods Till", description: "No account number. You match payments by phone number" },
          ]}
        />
        <TextField
          id="shortcode"
          label={`${kindLabel} number`}
          inputMode="numeric"
          autoComplete="off"
          value={shortcode}
          onValueChange={setShortcode}
          error={errors.shortcode}
        />
        {isPaybill ? (
          <ChoiceField
            id="accountFormat"
            name="accountFormat"
            legend="Account number tenants type"
            value={accountFormat}
            onValueChange={setAccountFormat}
            error={errors.accountFormat}
            options={[
              { value: "unit_code", label: "Their unit code", description: `For example ${exampleUnit}` },
              { value: "phone", label: "Their phone number", description: "Fails when someone else pays for them" },
            ]}
          />
        ) : (
          <input type="hidden" name="accountFormat" value={accountFormat} />
        )}
        <RulePreview title="What tenants see on their payment page">
          <ol className="flex list-decimal flex-col gap-0.5 pl-5">
            <li>Go to M-Pesa, then Lipa na M-Pesa</li>
            <li>
              {isPaybill ? "Pay Bill" : "Buy Goods and Services"}, {kindLabel} number{" "}
              <span className="font-medium tabular-nums">{shortcode || "not set"}</span>
            </li>
            {isPaybill ? (
              <li>
                Account number{" "}
                <span className="font-medium">{accountFormat === "unit_code" ? exampleUnit : examplePhone}</span>
              </li>
            ) : null}
            <li>Enter the amount and your M-Pesa PIN</li>
          </ol>
        </RulePreview>
      </SettingsSection>

      <SettingsSection title="Payout account" description="Where collected rent is settled. Only the owner can change this.">
        <TextField id="bankName" label="Bank" autoComplete="off" value={bankName} onValueChange={setBankName} error={errors.bankName} />
        <TextField
          id="bankAccountName"
          label="Name on the account"
          autoComplete="off"
          value={bankAccountName}
          onValueChange={setBankAccountName}
          error={errors.bankAccountName}
        />
        <TextField
          id="bankAccountNumber"
          label="New account number"
          optional
          description={`Current account ends ${settings.bankAccountLast4}. Leave blank to keep it.`}
          inputMode="numeric"
          autoComplete="off"
          value={bankAccountNumber}
          onValueChange={setBankAccountNumber}
          error={errors.bankAccountNumber}
        />
        <DetailList>
          <DetailRow term="Status">
            {settings.gatewayConnected ? (
              <StatusBadge tone="success">Connected</StatusBadge>
            ) : (
              <StatusBadge tone="warning">Not connected</StatusBadge>
            )}
          </DetailRow>
          <DetailRow term="Last payout">
            {settings.lastPayout ? (
              <>
                <MoneyAmount amount={settings.lastPayout.amount} /> on {formatDate(settings.lastPayout.paidOn, "long")}
              </>
            ) : null}
          </DetailRow>
        </DetailList>
      </SettingsSection>

      <SettingsSection title="Transaction fees" description="The payment provider takes a small fee on each payment made through Carols.">
        <ChoiceField
          id="feeBearer"
          name="feeBearer"
          legend="Who pays the fee"
          value={feeBearer}
          onValueChange={setFeeBearer}
          error={errors.feeBearer}
          options={[
            { value: "landlord", label: "I do", description: "Tenants pay the rent amount, the fee comes off your payout" },
            { value: "tenant", label: "The tenant", description: "The fee is added to what the tenant pays" },
          ]}
        />
      </SettingsSection>

      <SettingsFormFooter state={state} isPending={isPending} label="Save payment details" pendingLabel="Saving" />
    </form>
  )
}
