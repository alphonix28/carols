import { cn } from "@/lib/utils"

export type MpesaCodeProps = Omit<React.ComponentProps<"span">, "children"> & {
  code: string
}

// The confirmation code in a fixed-width face, so 0 and O or 1 and I read apart
// when a tenant quotes it to the landlord.
export function MpesaCode({ code, className, ...props }: MpesaCodeProps) {
  return (
    <span className={cn("font-mono font-medium whitespace-nowrap", className)} {...props}>
      {code}
    </span>
  )
}
