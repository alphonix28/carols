"use client"

import { TextField, type TextFieldProps } from "@/components/shared/text-field"
import { formatPhone } from "@/lib/format"

export type PhoneFieldProps = Omit<TextFieldProps, "type" | "inputMode" | "placeholder">

/** Takes a number typed any way, then shows it as +254 712 345 678 on leaving the field. */
export function PhoneField({ value, onValueChange, onBlur, autoComplete = "tel", ...props }: PhoneFieldProps) {
  return (
    <TextField
      type="tel"
      inputMode="tel"
      placeholder="0712 345 678"
      autoComplete={autoComplete}
      value={value}
      onValueChange={onValueChange}
      onBlur={(event) => {
        // Not while typing: reformatting then would move the cursor.
        const tidy = formatPhone(value)
        if (tidy !== value) onValueChange(tidy)
        onBlur?.(event)
      }}
      {...props}
    />
  )
}
