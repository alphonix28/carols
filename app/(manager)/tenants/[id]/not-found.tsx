import { PageContainer } from "@/components/layout/page-container"
import { NotFoundState } from "@/components/shared/not-found-state"

export default function TenantNotFound() {
  return (
    <PageContainer>
      <NotFoundState
        illustration="key-board"
        title="We could not find that tenant"
        description="They may have moved out and been removed, or the link is wrong. Search the tenant list instead."
        href="/tenants"
        linkLabel="Back to tenants"
      />
    </PageContainer>
  )
}
