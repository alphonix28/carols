import { cn } from "@/lib/utils"

export type PageContainerProps = React.ComponentProps<"div">

export function PageContainer({ className, ...props }: PageContainerProps) {
  return (
    <div
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8", className)}
      {...props}
    />
  )
}
