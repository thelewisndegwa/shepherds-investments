import { NextResponse } from "next/server";
import { readLedger } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ledger = await readLedger();
    return NextResponse.json(ledger, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not read the Google Sheet.";
    console.error("Could not read the Google Sheet", error);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
