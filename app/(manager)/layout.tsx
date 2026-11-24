import { AppShell } from "@/components/layout/app-shell"
import type { NavBadges } from "@/components/layout/nav-items"
import { countForApplicationFilter } from "@/lib/applications"
import { countForMaintenanceFilter } from "@/lib/maintenance"
import { countForFilter } from "@/lib/rent"
import { applications, maintenanceRequests, properties, rentRoll, vacantUnits } from "@/lib/sample-data"

export default function ManagerLayout({ children }: LayoutProps<"/">) {
  const units = properties.reduce((total, property) => total + property.units, 0)
  const portfolio = `${properties.length} properties, ${units} units`

  // Only things waiting on the landlord get a count, so a number always means "go look".
  const badges: NavBadges = {
    "/applications": { count: countForApplicationFilter(applications, "new"), description: "new applications" },
    "/payments": { count: countForFilter(rentRoll, "owing"), description: "tenants owing" },
    "/maintenance": { count: countForMaintenanceFilter(maintenanceRequests, "open"), description: "open repairs" },
  }

  return (
    <AppShell
      organizationName="Sample landlord"
      portfolio={portfolio}
      badges={badges}
      applyUnits={vacantUnits.map(({ unitCode, propertyName }) => ({ unitCode, propertyName }))}
    >
      {children}
    </AppShell>
  )
}
