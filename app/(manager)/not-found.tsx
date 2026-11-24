import { PageContainer } from "@/components/layout/page-container"
import { NotFoundState } from "@/components/shared/not-found-state"

export default function ManagerNotFound() {
  return (
    <PageContainer>
      <NotFoundState
        title="We could not find that page"
        description="It may have been removed, or the link has a typing mistake."
        href="/dashboard"
        linkLabel="Back to dashboard"
      />
    </PageContainer>
  )
}
