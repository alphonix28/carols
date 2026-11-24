import Link from "next/link"
import { ArrowLeftIcon } from "lucide-react"

import { BrandHeader } from "@/components/layout/brand-header"
import { ThemeToggle } from "@/components/shared/theme-toggle"

export type TenantHeaderProps = Omit<React.ComponentProps<typeof BrandHeader>, "subtitle"> & {
  propertyName: string
  unitCode: string
}

export function TenantHeader({ propertyName, unitCode, ...props }: TenantHeaderProps) {
  return (
    <BrandHeader subtitle={`${propertyName}, ${unitCode}`} {...props}>
      <div className="flex shrink-0 items-center gap-1">
        <Link
          href="/dashboard"
          className="inline-flex min-h-10 items-center gap-1 rounded-md px-2 text-sm text-primary-foreground/90 outline-none hover:bg-primary-foreground/10 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeftIcon className="size-4" aria-hidden />
          Landlord view
        </Link>
        <ThemeToggle tone="onPrimary" />
      </div>
    </BrandHeader>
  )
}
