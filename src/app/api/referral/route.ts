import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";
  return NextResponse.json({
    referralUrl: `${base}/register?ref=${user.username}`,
    code: user.username,
    invitees: 0,
    bonus: 0,
    status: "active",
  });
}
