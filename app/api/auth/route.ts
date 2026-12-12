import { NextResponse } from "next/server";
import {
  adminPasswordConfigured,
  clearSessionCookie,
  createSessionToken,
  isAdmin,
  passwordsMatch,
  sessionCookie,
  usernameMatches,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: await isAdmin() });
}

export async function POST(request: Request) {
  if (!adminPasswordConfigured()) {
    return NextResponse.json(
      { error: "Set ADMIN_USERNAME and ADMIN_PASSWORD before signing in." },
      { status: 500 },
    );
  }
  const body = (await request.json().catch(() => null)) as
    | { username?: string; password?: string }
    | null;
  if (!body?.username || !usernameMatches(body.username) || !body.password || !passwordsMatch(body.password)) {
    return NextResponse.json({ error: "That username or password is not correct." }, { status: 401 });
  }
  const cookie = sessionCookie(createSessionToken());
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}

export async function DELETE() {
  const cookie = clearSessionCookie();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
