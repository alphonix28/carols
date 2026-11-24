import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { cn } from "@/lib/utils"

export type ChoiceOption<T extends string> = {
  value: T
  label: string
  description?: string
}

export type ChoiceFieldProps<T extends string> = {
  id: string
  /** Set it when the choice posts with a form. */
  name?: string
  legend: string
  value: T | ""
  onValueChange: (value: T) => void
  options: ChoiceOption<T>[]
  error?: string
  className?: string
}

// Big tappable rows instead of tiny radio dots: easier with a thumb on a small screen.
export function ChoiceField<T extends string>({
  id,
  name,
  legend,
  value,
  onValueChange,
  options,
  error,
  className,
}: ChoiceFieldProps<T>) {
  return (
    <FieldSet data-invalid={error ? true : undefined} className={cn(className)}>
      <FieldLegend variant="label">{legend}</FieldLegend>
      <RadioGroup
        id={id}
        name={name}
        value={value}
        onValueChange={(next) => onValueChange(next as T)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      >
        {options.map((option) => (
          <FieldLabel key={option.value} htmlFor={`${id}-${option.value}`}>
            <Field orientation="horizontal" className="min-h-11">
              <FieldContent>
                <FieldTitle>{option.label}</FieldTitle>
                {option.description ? <FieldDescription>{option.description}</FieldDescription> : null}
              </FieldContent>
              <RadioGroupItem value={option.value} id={`${id}-${option.value}`} />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
      <FieldError id={`${id}-error`}>{error}</FieldError>
    </FieldSet>
  )
}
