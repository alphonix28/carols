import { Sidebar, SidebarContent, SidebarFooter, SidebarRail, SidebarSeparator } from "@/components/ui/sidebar"
import type { NavBadges } from "@/components/layout/nav-items"
import { SidebarBrand } from "@/components/layout/sidebar-brand"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { SidebarAccountMenu, type ApplyFormLink } from "@/components/layout/sidebar-account-menu"
import { SidebarCollapseButton } from "@/components/layout/sidebar-collapse-button"
import { cn } from "@/lib/utils"

export type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  organizationName: string
  portfolio: string
  badges?: NavBadges
  applyUnits?: ApplyFormLink[]
}

export function AppSidebar({ organizationName, portfolio, badges, applyUnits, className, ...props }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon" className={cn(className)} {...props}>
      <SidebarBrand portfolio={portfolio} />

      <SidebarContent className="gap-1 pt-2">
        <SidebarNav aria-label="Daily work" section="work" badges={badges} />
        <SidebarSeparator className="mx-4 group-data-[collapsible=icon]:mx-2" />
        <SidebarNav aria-label="Records and setup" section="records" badges={badges} />
      </SidebarContent>

      <SidebarFooter className="gap-1 border-t border-sidebar-border p-2">
        <SidebarCollapseButton />
        <SidebarAccountMenu organizationName={organizationName} role="Landlord account" applyUnits={applyUnits} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
