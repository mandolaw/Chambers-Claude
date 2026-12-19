import { NextResponse, after } from "next/server";
import { issuePasswordReset } from "@/lib/passwordReset";

// Always gives the same answer, at the same speed, so nobody can use it to
// find out who has an account.
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email || "").trim().toLowerCase();
  if (!email) return NextResponse.json({ error: "Enter your email address." }, { status: 400 });
  after(() => issuePasswordReset(email).catch((e) => console.error("Failed to send password reset:", e)));
  return NextResponse.json({ ok: true });
}
