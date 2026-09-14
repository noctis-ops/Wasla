import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/dashboard/AppShell";
import FilesManager from "@/components/files/FilesManager";

export const metadata: Metadata = {
  title: "الملفات",
  robots: { index: false, follow: false },
};

export default async function FilesPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const files = await prisma.link.findMany({ where: { userId: user.id, type: "FILE" }, orderBy: { createdAt: "desc" } });
  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <FilesManager files={files.map((f) => ({ id: f.id, title: f.title, destination: f.destination, createdAt: f.createdAt }))} />
    </AppShell>
  );
}
