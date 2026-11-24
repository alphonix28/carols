import { rentRollCsv, rentRollFileName } from "@/lib/rent-roll-csv"
import { SAMPLE_MONTH, rentRoll } from "@/lib/sample-data"

export async function GET() {
  // A byte order mark so Excel reads the file as UTF-8.
  return new Response(`﻿${rentRollCsv(rentRoll)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${rentRollFileName(SAMPLE_MONTH)}"`,
    },
  })
}
