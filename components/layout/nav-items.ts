import {
  BarChart3Icon,
  Building2Icon,
  FileTextIcon,
  LayoutDashboardIcon,
  ReceiptIcon,
  SettingsIcon,
  UsersIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react"

export type NavItem = {
  href: string
  label: string
  /** Shorter label for the phone tab bar. */
  shortLabel?: string
  icon: LucideIcon
  /** Shown as a tab on phones; everything else sits behind "More". */
  inTabBar?: boolean
  /** Daily work sits at the top of the sidebar; records and setup sit below a divider. */
  section: "work" | "records"
}

/** A count of things waiting on the landlord, shown beside a nav item. */
export type NavBadge = {
  count: number
  /** Read out with the count, e.g. "tenants owing". */
  description: string
}

/** Badges keyed by nav item href. */
export type NavBadges = Partial<Record<string, NavBadge>>

// Market-standard order (research/COMPETITOR_RESEARCH.md 4.1).
export const managerNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboardIcon, inTabBar: true, section: "work" },
  { href: "/properties", label: "Properties", icon: Building2Icon, section: "work" },
  { href: "/applications", label: "Applications", icon: FileTextIcon, section: "work" },
  { href: "/tenants", label: "Tenants", icon: UsersIcon, inTabBar: true, section: "work" },
  { href: "/payments", label: "Payments", icon: ReceiptIcon, inTabBar: true, section: "work" },
  { href: "/maintenance", label: "Maintenance", shortLabel: "Repairs", icon: WrenchIcon, inTabBar: true, section: "work" },
  { href: "/reports", label: "Reports", icon: BarChart3Icon, section: "records" },
  { href: "/settings", label: "Settings", icon: SettingsIcon, section: "records" },
]

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}
