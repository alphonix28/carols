import { PhoneLink } from "@/components/shared/phone-link"
import { StatusBadge } from "@/components/shared/status-badge"
import { staffRoleLabels, type PropertyOption, type StaffMember } from "@/lib/settings"
import { cn } from "@/lib/utils"

export type StaffListProps = React.ComponentProps<"ul"> & {
  staff: StaffMember[]
  properties: PropertyOption[]
}

export function StaffList({ staff, properties, className, ...props }: StaffListProps) {
  const propertyName = (id: string) => properties.find((p) => p.id === id)?.name ?? id
  return (
    <ul className={cn("flex flex-col divide-y rounded-lg border", className)} {...props}>
      {staff.map((member) => (
        <li key={member.id} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 px-3 py-2.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            <p className="text-sm font-medium">{member.name}</p>
            <p className="text-sm text-muted-foreground">
              <PhoneLink phone={member.phone} />
              {", "}
              {member.propertyIds.length === 0 ? "all properties" : member.propertyIds.map(propertyName).join(", ")}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {member.status === "invited" ? <StatusBadge tone="warning">Invite sent</StatusBadge> : null}
            <StatusBadge tone={member.role === "owner" ? "info" : "neutral"}>{staffRoleLabels[member.role]}</StatusBadge>
          </div>
        </li>
      ))}
    </ul>
  )
}
