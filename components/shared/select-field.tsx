import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { FieldLabelText } from "@/components/shared/field-label-text"
import { cn } from "@/lib/utils"

export type SelectFieldProps = {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  options: readonly string[] | readonly { value: string; label: string }[]
  placeholder?: string
  description?: React.ReactNode
  error?: string
  optional?: boolean
  autoComplete?: string
  className?: string
}

// A native select: on Android it opens the phone's own picker, which people know.
export function SelectField({
  id,
  label,
  value,
  onValueChange,
  options,
  placeholder = "Choose one",
  description,
  error,
  optional,
  autoComplete,
  className,
}: SelectFieldProps) {
  const describedBy = [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ")
  return (
    <Field data-invalid={error ? true : undefined} className={cn(className)}>
      <FieldLabel htmlFor={id}>
        <FieldLabelText optional={optional}>{label}</FieldLabelText>
      </FieldLabel>
      <NativeSelect
        id={id}
        name={id}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        autoComplete={autoComplete}
        required={!optional}
        className="w-full *:data-[slot=native-select]:h-11 md:*:data-[slot=native-select]:h-9"
      >
        <NativeSelectOption value="" disabled>
          {placeholder}
        </NativeSelectOption>
        {options.map((option) => {
          const item = typeof option === "string" ? { value: option, label: option } : option
          return (
            <NativeSelectOption key={item.value} value={item.value}>
              {item.label}
            </NativeSelectOption>
          )
        })}
      </NativeSelect>
      {description ? <FieldDescription id={`${id}-hint`}>{description}</FieldDescription> : null}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  )
}
