import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, SESSION_COOKIE } from "@/lib/auth";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const sessions = await prisma.session.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  let current = "";
  if (token) {
    try {
      const secret = new TextEncoder().encode(process.env.AUTH_SECRET ?? "wasla-dev-secret-change-in-production");
      const { payload } = await jwtVerify(token, secret);
      current = String(payload.jti ?? "");
    } catch {}
  }
  return NextResponse.json({
    sessions: sessions.map((s) => ({
      id: s.id,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      ip: s.ip,
      userAgent: s.userAgent,
      current: s.token === token || s.id === current,
    })),
  });
}
