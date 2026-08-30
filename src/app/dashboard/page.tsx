import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/dashboard/AppShell";
import { prisma } from "@/lib/prisma";
import DashboardContent from "@/components/dashboard/DashboardContent";

export const metadata: Metadata = {
  title: "لوحة التحكم",
  robots: { index: false, follow: false },
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const [linkCount, qrCount, clickData] = await Promise.all([
    prisma.link.count({ where: { userId: user.id } }),
    prisma.qrCode.count({ where: { userId: user.id } }),
    prisma.analyticsEvent.count({ where: { userId: user.id } }),
  ]);

  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <DashboardContent
        stats={{ linkCount, qrCount, clickData }}
        username={user.username}
        name={user.name}
      />
    </AppShell>
  );
}
