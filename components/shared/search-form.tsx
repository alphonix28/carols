import { SearchIcon } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

export type SearchFormProps = Omit<React.ComponentProps<"form">, "action" | "children"> & {
  /** The page the search reloads, e.g. "/tenants". */
  action: string
  label: string
  placeholder?: string
  defaultValue?: string
  /** Other query values to keep, such as the active filter. */
  keep?: Record<string, string | undefined>
}

// A plain GET form: results come from the server, so search works before any
// JavaScript loads and the URL can be shared.
export function SearchForm({
  action,
  label,
  placeholder,
  defaultValue,
  keep = {},
  className,
  ...props
}: SearchFormProps) {
  return (
    <form action={action} role="search" className={cn("w-full sm:max-w-xs", className)} {...props}>
      {Object.entries(keep).map(([name, value]) =>
        value ? <input key={name} type="hidden" name={name} value={value} /> : null
      )}
      <InputGroup>
        <InputGroupAddon>
          <SearchIcon aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          name="q"
          aria-label={label}
          placeholder={placeholder}
          defaultValue={defaultValue}
          autoComplete="off"
          enterKeyHint="search"
        />
      </InputGroup>
    </form>
  )
}
