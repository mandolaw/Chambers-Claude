import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";

const TTL_MS = 60 * 60 * 1000; // 1 hour
const COOLDOWN_MS = 60 * 1000;

// Only a hash is stored, so a leaked database can't be used to reset anyone's
// password. The prefix keeps these apart from email-verification tokens.
export const resetKey = (token: string) => "reset_" + createHash("sha256").update(token).digest("hex");

export async function issuePasswordReset(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;
  const recent = await prisma.verificationToken.findFirst({
    where: { userId: user.id, token: { startsWith: "reset_" }, createdAt: { gt: new Date(Date.now() - COOLDOWN_MS) } },
  });
  if (recent) return;
  const token = randomBytes(32).toString("hex");
  await prisma.verificationToken.create({ data: { userId: user.id, token: resetKey(token), expiresAt: new Date(Date.now() + TTL_MS) } });
  await sendPasswordResetEmail(user.email, user.name, token);
}
