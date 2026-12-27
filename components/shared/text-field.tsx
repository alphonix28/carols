import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { FieldLabelText } from "@/components/shared/field-label-text"
import { cn } from "@/lib/utils"

export type TextFieldProps = Omit<React.ComponentProps<typeof Input>, "onChange" | "value" | "id"> & {
  id: string
  label: string
  value: string
  onValueChange: (value: string) => void
  description?: React.ReactNode
  error?: string
  optional?: boolean
  /** For the input itself; className goes to the whole field. */
  inputClassName?: string
}

export function TextField({
  id,
  label,
  value,
  onValueChange,
  description,
  error,
  optional,
  className,
  inputClassName,
  ...inputProps
}: TextFieldProps) {
  const describedBy = [description && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ")
  return (
    <Field data-invalid={error ? true : undefined} className={cn(className)}>
      <FieldLabel htmlFor={id}>
        <FieldLabelText optional={optional}>{label}</FieldLabelText>
      </FieldLabel>
      <Input
        id={id}
        name={id}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        required={!optional}
        className={cn("h-11 md:h-9", inputClassName)}
        {...inputProps}
      />
      {description ? <FieldDescription id={`${id}-hint`}>{description}</FieldDescription> : null}
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </Field>
  )
}
