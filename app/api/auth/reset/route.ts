import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { resetKey } from "@/lib/passwordReset";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const token = String(body?.token || "");
  const password = String(body?.password || "");
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  const record = token ? await prisma.verificationToken.findUnique({ where: { token: resetKey(token) } }) : null;
  if (!record || record.expiresAt < new Date()) {
    return NextResponse.json({ error: "That link has expired or was already used. Ask for a new one." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  // Using the link proves he owns the email, so it counts as verified too
  await prisma.$transaction([
    prisma.user.updateMany({ where: { id: record.userId }, data: { passwordHash } }),
    prisma.user.updateMany({ where: { id: record.userId, emailVerified: null }, data: { emailVerified: new Date() } }),
    prisma.verificationToken.deleteMany({ where: { userId: record.userId } }),
  ]);
  return NextResponse.json({ ok: true });
}
