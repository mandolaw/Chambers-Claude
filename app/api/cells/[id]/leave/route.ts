import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Leaves a Cell, deleting what this man posted in it. The last man out
// deletes the Cell.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const userId = (session.user as any).id as string;
  const { id: cellId } = await params;

  await prisma.$transaction([
    prisma.reaction.deleteMany({ where: { userId, post: { cellId } } }),
    prisma.cellPost.deleteMany({ where: { authorId: userId, cellId } }),
    prisma.checkIn.deleteMany({ where: { userId, cellId } }),
    prisma.membership.deleteMany({ where: { userId, cellId } }),
    prisma.cell.deleteMany({ where: { id: cellId, memberships: { none: {} } } }),
  ]);

  return NextResponse.json({ ok: true });
}
