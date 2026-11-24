import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import type { ApplyFormLink } from "@/components/layout/sidebar-account-menu"
import { MobileTabBar } from "@/components/layout/mobile-tab-bar"
import type { NavBadges } from "@/components/layout/nav-items"
import { cn } from "@/lib/utils"

export type AppShellProps = React.ComponentProps<"div"> & {
  organizationName: string
  portfolio: string
  badges?: NavBadges
  applyUnits?: ApplyFormLink[]
}

export function AppShell({ organizationName, portfolio, badges, applyUnits, className, children, ...props }: AppShellProps) {
  return (
    // Printing (receipts, reports) drops the navigation so only the page itself goes to paper.
    <SidebarProvider className={cn("print:**:data-[slot=sidebar]:hidden", className)} {...props}>
      <AppSidebar organizationName={organizationName} portfolio={portfolio} badges={badges} applyUnits={applyUnits} />
      <SidebarInset className="min-w-0 pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0 print:pb-0">
        {children}
      </SidebarInset>
      <MobileTabBar className="print:hidden" />
    </SidebarProvider>
  )
}
