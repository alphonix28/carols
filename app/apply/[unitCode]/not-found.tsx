import { BrandHeader } from "@/components/layout/brand-header"
import { EmptyState } from "@/components/shared/empty-state"

// Applicants arrive from a shared link, often after the unit has been let.
// There is nowhere useful to send them inside the app, so no button.
export default function ApplyNotFound() {
  return (
    <>
      <BrandHeader subtitle="Rental application" />
      <main className="mx-auto flex w-full max-w-xl flex-col px-4 pt-5 pb-8">
        <EmptyState
          illustration="empty-unit"
          title="This unit is not taking applications"
          description="It may already be let, or the link has a typing mistake. Ask the landlord or caretaker for a new link."
        />
      </main>
    </>
  )
}
