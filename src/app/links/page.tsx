import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/dashboard/AppShell";
import LinksManager from "@/components/links/LinksManager";

export const metadata: Metadata = {
  title: "إدارة الروابط",
  robots: { index: false, follow: false },
};

export default async function LinksPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const links = await prisma.link.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

  const base = process.env.NEXT_PUBLIC_APP_URL ?? "";

  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <LinksManager user={user} initialLinks={links.map((l) => ({ ...l, shortUrl: `${base}/r/${l.shortCode}` }))} />
    </AppShell>
  );
}
