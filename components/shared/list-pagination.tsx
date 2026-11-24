import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { pageWindow, withPage, type Page } from "@/lib/pagination"
import { cn } from "@/lib/utils"

export type ListPaginationProps = Omit<React.ComponentProps<"div">, "children"> & {
  page: Pick<Page<unknown>, "page" | "pageCount" | "total" | "from" | "to">
  /** The list URL with its filters and search, e.g. "/tenants?show=owing". */
  href: string
  /** Plural name for what is listed, e.g. "tenants". */
  noun: string
}

// Shown in place of a link at either end so Previous and Next never jump around.
function DisabledEnd({ direction }: { direction: "previous" | "next" }) {
  return (
    <Button variant="ghost" disabled className={direction === "previous" ? "pl-1.5!" : "pr-1.5!"}>
      {direction === "previous" ? <ChevronLeftIcon data-icon="inline-start" /> : null}
      <span className="hidden sm:block">{direction === "previous" ? "Previous" : "Next"}</span>
      {direction === "next" ? <ChevronRightIcon data-icon="inline-end" /> : null}
    </Button>
  )
}

// Says where you are in the list and moves between pages with plain links, so it
// works without JavaScript. Phones get "Page 2 of 5" instead of numbers to fit 360px.
export function ListPagination({ page, href, noun, className, ...props }: ListPaginationProps) {
  if (page.pageCount <= 1) return null

  return (
    <div
      className={cn("flex flex-wrap items-center justify-between gap-x-4 gap-y-2", className)}
      {...props}
    >
      <p className="text-sm text-muted-foreground tabular-nums">
        {page.from} to {page.to} of {page.total} {noun}
      </p>

      <Pagination aria-label={`Pages of ${noun}`} className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            {page.page > 1 ? (
              <PaginationPrevious href={withPage(href, page.page - 1)} />
            ) : (
              <DisabledEnd direction="previous" />
            )}
          </PaginationItem>

          <PaginationItem className="px-2 text-sm tabular-nums sm:hidden">
            Page {page.page} of {page.pageCount}
          </PaginationItem>

          {pageWindow(page.page, page.pageCount).map((entry, index) => (
            <PaginationItem key={entry === "gap" ? `gap-${index}` : entry} className="hidden sm:block">
              {entry === "gap" ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink
                  href={withPage(href, entry)}
                  isActive={entry === page.page}
                  aria-label={`Page ${entry}`}
                  className="tabular-nums"
                >
                  {entry}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}

          <PaginationItem>
            {page.page < page.pageCount ? (
              <PaginationNext href={withPage(href, page.page + 1)} />
            ) : (
              <DisabledEnd direction="next" />
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
