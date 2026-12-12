import { readLedger } from "@/lib/store";
import { summarize } from "@/lib/stats";

export const dynamic = "force-dynamic";

function csvCell(value: string | number): string {
  const text = String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  const ledger = await readLedger();
  const stats = summarize(ledger);
  const visibleRoundIndexes = ledger.rounds
    .map((_, index) => index)
    .filter((index) => stats.roundTotals[index] > 0);
  const rows = [
    ["Member", ...visibleRoundIndexes.map((index) => ledger.rounds[index]), "Total Paid (Ksh)"],
    ...ledger.members.map((member, index) => [
      member.name,
      ...visibleRoundIndexes.map((roundIndex) => member.amounts[roundIndex] ?? 0),
      stats.memberTotals[index] ?? 0,
    ]),
    ["TOTAL", ...visibleRoundIndexes.map((index) => stats.roundTotals[index]), stats.total],
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}\r\n`;
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="shepherds-investments.csv"',
      "Cache-Control": "no-store",
    },
  });
}
