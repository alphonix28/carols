"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field"
import { CheckboxField } from "@/components/shared/checkbox-field"
import { ChoiceField } from "@/components/shared/choice-field"
import { TextareaField } from "@/components/shared/textarea-field"
import { RulePreview } from "@/components/settings/rule-preview"
import { SettingsFormFooter } from "@/components/settings/settings-form-footer"
import { SettingsSection } from "@/components/settings/settings-section"
import { useSettingsForm } from "@/hooks/use-settings-form"
import { saveReminders } from "@/lib/actions/settings"
import {
  fillTemplate,
  placeholders,
  reminderMomentLabels,
  reminderMoments,
  smsParts,
  type AccountFormat,
  type ReminderChannel,
  type ReminderMoment,
  type ReminderSettings,
  type SmsSample,
} from "@/lib/settings"

export type RemindersFormProps = {
  settings: ReminderSettings
  accountFormat: AccountFormat
  sample: SmsSample
}

export function RemindersForm({ settings, accountFormat, sample }: RemindersFormProps) {
  const { state, errors, isPending, onSubmit } = useSettingsForm(saveReminders)
  const [moments, setMoments] = useState<ReminderMoment[]>(settings.moments)
  const [channel, setChannel] = useState<ReminderChannel>(settings.channel)
  const [quietHours, setQuietHours] = useState(settings.quietHours)
  const [template, setTemplate] = useState(settings.template)

  const message = fillTemplate(template, sample, accountFormat)
  const parts = smsParts(message)

  function toggleMoment(moment: ReminderMoment, checked: boolean) {
    // Keep the schedule in calendar order whatever order the boxes are ticked in.
    setMoments((current) =>
      reminderMoments.filter((m) => (m === moment ? checked : current.includes(m)))
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col">
      <SettingsSection title="When to remind" description="Only tenants who still owe get a reminder. Paid tenants are skipped.">
        <FieldSet data-invalid={errors.moments ? true : undefined}>
          <FieldLegend variant="label">Send a reminder</FieldLegend>
          <FieldDescription>Untick everything to turn automatic reminders off.</FieldDescription>
          <FieldGroup className="gap-3">
            {reminderMoments.map((moment) => (
              <CheckboxField
                key={moment}
                id={`moment-${moment}`}
                name="moments"
                value={moment}
                checked={moments.includes(moment)}
                onCheckedChange={(checked) => toggleMoment(moment, checked)}
                label={reminderMomentLabels[moment]}
              />
            ))}
          </FieldGroup>
          <FieldError>{errors.moments}</FieldError>
        </FieldSet>
        <CheckboxField
          id="quietHours"
          checked={quietHours}
          onCheckedChange={setQuietHours}
          label="Hold messages between 8 pm and 7 am"
          description="Anything due overnight goes out at 7 am."
        />
      </SettingsSection>

      <SettingsSection title="How to send" description="SMS reaches every phone. WhatsApp is cheaper but needs data.">
        <ChoiceField
          id="channel"
          name="channel"
          legend="Send reminders by"
          value={channel}
          onValueChange={setChannel}
          error={errors.channel}
          options={[
            { value: "sms", label: "SMS" },
            { value: "whatsapp", label: "WhatsApp", description: "Falls back to SMS if the number is not on WhatsApp" },
            { value: "both", label: "SMS and WhatsApp" },
          ]}
        />
      </SettingsSection>

      <SettingsSection title="Message" description="Words in curly brackets are filled in for each tenant.">
        <TextareaField
          id="template"
          label="Reminder text"
          rows={4}
          maxLength={459}
          value={template}
          onValueChange={setTemplate}
          error={errors.template}
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Add a detail to the message">
          {placeholders.map((placeholder) => (
            <Button
              key={placeholder}
              type="button"
              variant="outline"
              size="sm"
              className="h-9 font-normal"
              onClick={() => setTemplate((t) => `${t.trimEnd()} ${placeholder}`)}
            >
              {placeholder}
            </Button>
          ))}
        </div>
        <RulePreview title={`What ${sample.name.split(" ")[0]} in ${sample.unit} would get`}>
          <p className="rounded-lg border bg-card p-3 leading-relaxed">{message}</p>
          <p className="text-xs text-muted-foreground tabular-nums">
            {message.length} characters, {parts} SMS {parts === 1 ? "part" : "parts"}
            {parts > 1 ? ". Each part is charged, so shorter is cheaper." : ""}
          </p>
        </RulePreview>
      </SettingsSection>

      <SettingsFormFooter state={state} isPending={isPending} label="Save reminders" pendingLabel="Saving" />
    </form>
  )
}
