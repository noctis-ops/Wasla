import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/dashboard/AppShell";
import VCardBuilder from "@/components/vcard/VCardBuilder";

export const metadata: Metadata = {
  title: "مولّد vCard",
  robots: { index: false, follow: false },
};

export default async function VCardPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <div className="mb-6">
        <h1 className="text-2xl font-black">مولّد vCard</h1>
        <p className="mt-1 text-sm text-t3">أنشئ بطاقة اتصال رقمية قابلة للحفظ والتحميل.</p>
      </div>
      <VCardBuilder initialName={user.name} initialEmail={user.email} />
    </AppShell>
  );
}
