import { PageContainer } from "@/components/layout/page-container"
import { NotFoundState } from "@/components/shared/not-found-state"

export default function PropertyNotFound() {
  return (
    <PageContainer>
      <NotFoundState
        illustration="apartments"
        title="We could not find that property"
        description="It may have been removed, or the link is wrong. Your other properties are on the list."
        href="/properties"
        linkLabel="Back to properties"
      />
    </PageContainer>
  )
}
