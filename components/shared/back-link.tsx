import Link from "next/link"
import { ChevronLeftIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type BackLinkProps = React.ComponentProps<typeof Link>

/** Back to the list a detail page came from. Children name that list, e.g. "Tenants". */
export function BackLink({ className, children, ...props }: BackLinkProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2 self-start", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      {children}
    </Link>
  )
}
