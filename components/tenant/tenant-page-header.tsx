import { PageHeader, PageHeaderDescription, PageHeaderTitle } from "@/components/shared/page-header"

export type TenantPageHeaderProps = Omit<React.ComponentProps<typeof PageHeader>, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
}

// A smaller title than the landlord console: on a 360px screen the content matters more.
// Children are actions shown beside the title.
export function TenantPageHeader({ title, description, children, ...props }: TenantPageHeaderProps) {
  return (
    <PageHeader {...props}>
      <div className="flex min-w-0 flex-col gap-1">
        <PageHeaderTitle className="text-xl">{title}</PageHeaderTitle>
        {description ? <PageHeaderDescription>{description}</PageHeaderDescription> : null}
      </div>
      {children}
    </PageHeader>
  )
}
