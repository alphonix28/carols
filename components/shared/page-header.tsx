import { cn } from "@/lib/utils"

export type PageHeaderProps = React.ComponentProps<"header">

export function PageHeader({ className, ...props }: PageHeaderProps) {
  return (
    <header
      className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3", className)}
      {...props}
    />
  )
}

export type PageHeaderTitleProps = React.ComponentProps<"h1">

export function PageHeaderTitle({ className, ...props }: PageHeaderTitleProps) {
  return (
    <h1
      className={cn("font-heading text-2xl font-semibold tracking-tight text-primary", className)}
      {...props}
    />
  )
}

export type PageHeaderDescriptionProps = React.ComponentProps<"p">

export function PageHeaderDescription({ className, ...props }: PageHeaderDescriptionProps) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...props} />
}

export type PageHeaderActionsProps = React.ComponentProps<"div">

export function PageHeaderActions({ className, ...props }: PageHeaderActionsProps) {
  return <div className={cn("flex flex-wrap items-center gap-2", className)} {...props} />
}
