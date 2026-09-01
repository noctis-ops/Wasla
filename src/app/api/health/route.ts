import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { appUrl, dbEngine, integrations } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  let db = "ok";
  let users = 0;
  try {
    users = await prisma.user.count();
  } catch {
    db = "error";
  }

  const ints = integrations();
  const ready = db === "ok" && ints.stripe === true; // جاهزية الدفع هي المقياس الأساسي

  return NextResponse.json({
    status: db === "ok" ? "ok" : "degraded",
    readiness: ready ? "ready" : "partial",
    uptime: Math.floor(process.uptime()),
    db: { engine: dbEngine(), status: db, users },
    integrations: ints,
    version: process.env.npm_package_version ?? "0.1.0",
    url: appUrl(),
    time: new Date().toISOString(),
  });
}
