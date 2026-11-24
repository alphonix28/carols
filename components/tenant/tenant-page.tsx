import { cn } from "@/lib/utils"

export type TenantPageProps = React.ComponentProps<"main">

// One column sized for a phone. The bottom padding keeps the last card clear of the tab bar.
export function TenantPage({ className, ...props }: TenantPageProps) {
  return <main className={cn("mx-auto flex w-full max-w-md flex-col gap-4 px-4 pt-4 pb-24", className)} {...props} />
}
