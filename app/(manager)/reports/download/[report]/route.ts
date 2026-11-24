import { reportCsv, reportFileName, reportKinds, type ReportKind } from "@/lib/reports"

function isReportKind(value: string): value is ReportKind {
  return (reportKinds as readonly string[]).includes(value)
}

export async function GET(_request: Request, ctx: RouteContext<"/reports/download/[report]">) {
  const { report } = await ctx.params
  if (!isReportKind(report)) return new Response("No such report", { status: 404 })

  // A byte order mark so Excel reads the file as UTF-8.
  return new Response(`﻿${reportCsv(report)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${reportFileName(report)}"`,
    },
  })
}
