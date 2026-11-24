"use client"

import { PageContainer } from "@/components/layout/page-container"
import { ErrorState } from "@/components/shared/error-state"

export default function ManagerError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <PageContainer>
      <ErrorState error={error} retry={retry} />
    </PageContainer>
  )
}
