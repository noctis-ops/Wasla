import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/dashboard/AppShell";
import SettingsContent from "@/components/settings/SettingsContent";

export const metadata: Metadata = {
  title: "الإعدادات",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <SettingsContent user={{ username: user.username, name: user.name, email: user.email }} />
    </AppShell>
  );
}
