import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  let db = "ok";
  try {
    await prisma.user.count();
  } catch {
    db = "error";
  }
  return NextResponse.json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    db,
    version: process.env.npm_package_version ?? "0.1.0",
    time: new Date().toISOString(),
  });
}
