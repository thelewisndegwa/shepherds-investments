import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { normalizeLedger } from "@/lib/stats";
import { readLedger, writeLedger } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const ledger = await readLedger();
  return NextResponse.json(ledger);
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Sign in on the admin page first." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const ledger = await writeLedger(normalizeLedger(body));
    return NextResponse.json(ledger);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save the sheet.";
    const status = /needs a name|missing|invalid|must be|listed more than once|too large|or fewer|at least one/.test(
      message,
    )
      ? 400
      : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
