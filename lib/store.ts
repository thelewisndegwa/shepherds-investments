import { normalizeLedger } from "./stats";
import type { Ledger } from "./types";

const SHEET_CSV_URL =
  "https://docs.google.com/spreadsheets/d/10Yaoj-AjV9RlULSSkz99y027FHCc3LRcg4tw3MtH4sw/export?format=csv&gid=0";

function parseCsv(content: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let index = 0; index < content.length; index += 1) {
    const character = content[index];
    if (quoted) {
      if (character === '"' && content[index + 1] === '"') {
        field += '"';
        index += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field === "") {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n" || character === "\r") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      if (character === "\r" && content[index + 1] === "\n") index += 1;
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error("The Google Sheet CSV contains an unfinished quoted field.");
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function parseSheet(content: string): Ledger {
  const rows = parseCsv(content);
  const headerIndex = rows.findIndex((row) => row[0]?.trim().toLowerCase() === "member");
  if (headerIndex < 0) {
    throw new Error("Could not find a 'Member' header in the Google Sheet.");
  }

  const headers = rows[headerIndex];
  const memberIndex = headers.findIndex((header) => header.trim().toLowerCase() === "member");
  const totalIndex = headers.findIndex(
    (header, index) => index > memberIndex && /^total\b/i.test(header.trim()),
  );
  if (totalIndex < 0) {
    throw new Error("Could not find the 'Total Paid' column in the Google Sheet.");
  }

  const roundColumns = headers
    .map((header, index) => ({ index, label: header.trim().replace(/\s*\(ksh\)\s*$/i, "") }))
    .filter(({ index, label }) => index > memberIndex && index < totalIndex && label);
  if (roundColumns.length === 0) {
    throw new Error("Could not find any round columns in the Google Sheet.");
  }

  const members: Ledger["members"] = [];
  for (const row of rows.slice(headerIndex + 1)) {
    const name = row[memberIndex]?.trim() ?? "";
    if (!name) continue;
    if (/^(?:grand\s+)?total\b/i.test(name)) break;

    const amounts = roundColumns.map(({ index, label }) => {
      const raw = row[index]?.trim() ?? "";
      if (!raw) return 0;
      const amount = Number(raw.replace(/,/g, "").replace(/^ksh\s*/i, ""));
      if (!Number.isFinite(amount) || amount < 0) {
        throw new Error(`Invalid amount for ${name} in ${label}.`);
      }
      return amount;
    });
    members.push({ name, amounts });
  }

  if (members.length === 0) {
    throw new Error("No member rows were found in the Google Sheet.");
  }

  return normalizeLedger({
    rounds: roundColumns.map(({ label }) => label),
    members,
  });
}

export async function readLedger(): Promise<Ledger> {
  const response = await fetch(SHEET_CSV_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Google Sheets returned HTTP ${response.status}.`);
  }
  return parseSheet(await response.text());
}
