import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Illustration, type IllustrationName } from "@/components/shared/illustration"
import { cn } from "@/lib/utils"

export type EmptyStateProps = Omit<React.ComponentProps<typeof Empty>, "title"> & {
  illustration: IllustrationName
  title: string
  description: React.ReactNode
}

// One empty state for the whole app: a picture, what is missing, and what to do
// next. Actions go in as children.
export function EmptyState({ illustration, title, description, className, children, ...props }: EmptyStateProps) {
  return (
    <Empty className={cn("border bg-card py-10", className)} {...props}>
      <EmptyHeader>
        <EmptyMedia>
          <Illustration name={illustration} size="lg" />
        </EmptyMedia>
        <EmptyTitle className="text-base">{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {children ? <EmptyContent>{children}</EmptyContent> : null}
    </Empty>
  )
}
