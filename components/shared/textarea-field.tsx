import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { FieldLabelText } from "@/components/shared/field-label-text"
import { cn } from "@/lib/utils"

export type TextareaFieldProps = Omit<React.ComponentProps<typeof Textarea>, "onChange" | "value" | "id"> & {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  description?: React.ReactNode
  error?: string
  optional?: boolean
}

export function TextareaField({
  id,
  label,
  value,
  onValueChange,
  description,
  error,
  optional,
  className,
  ...textareaProps
}: TextareaFieldProps) {
  const describedBy = [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ")
  return (
    <Field data-invalid={error ? true : undefined} className={cn(className)}>
      <FieldLabel htmlFor={id}>
        <FieldLabelText optional={optional}>{label}</FieldLabelText>
      </FieldLabel>
      <Textarea
        id={id}
        name={id}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        required={!optional}
        {...textareaProps}
      />
      {description ? <FieldDescription id={`${id}-hint`}>{description}</FieldDescription> : null}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  )
}
