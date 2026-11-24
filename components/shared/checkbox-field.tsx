import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { cn } from "@/lib/utils"

export type CheckboxFieldProps = {
  id: string
  /** Defaults to the id. Several boxes can share one name and post their values as a list. */
  name?: string
  value?: string
  label: React.ReactNode
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  description?: React.ReactNode
  error?: string
  className?: string
}

export function CheckboxField({
  id,
  name,
  value,
  label,
  checked,
  onCheckedChange,
  description,
  error,
  className,
}: CheckboxFieldProps) {
  return (
    <Field orientation="horizontal" data-invalid={error ? true : undefined} className={cn(className)}>
      <Checkbox
        id={id}
        name={name ?? id}
        value={value}
        checked={checked}
        onCheckedChange={(next) => onCheckedChange(next === true)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      <FieldContent>
        <FieldLabel htmlFor={id} className="font-normal">
          {label}
        </FieldLabel>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
        <FieldError id={`${id}-error`}>{error}</FieldError>
      </FieldContent>
    </Field>
  )
}
