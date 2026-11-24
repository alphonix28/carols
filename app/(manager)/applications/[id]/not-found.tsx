import { PageContainer } from "@/components/layout/page-container"
import { NotFoundState } from "@/components/shared/not-found-state"

export default function ApplicationNotFound() {
  return (
    <PageContainer>
      <NotFoundState
        title="We could not find that application"
        description="It may have been withdrawn or removed, or the link is wrong. Other applications are on the list."
        href="/applications"
        linkLabel="Back to applications"
      />
    </PageContainer>
  )
}
