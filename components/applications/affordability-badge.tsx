import { StatusBadge } from "@/components/shared/status-badge"
import { INCOME_TO_RENT_TARGET, meetsIncomeTarget } from "@/lib/applications"

export type AffordabilityBadgeProps = Omit<React.ComponentProps<typeof StatusBadge>, "tone"> & {
  /** Monthly income divided by monthly rent. */
  ratio: number
}

export function AffordabilityBadge({ ratio, ...props }: AffordabilityBadgeProps) {
  const meets = meetsIncomeTarget(ratio)
  return (
    <StatusBadge tone={meets ? "success" : "warning"} {...props}>
      {meets ? "Meets" : "Below"} {INCOME_TO_RENT_TARGET}x
    </StatusBadge>
  )
}
