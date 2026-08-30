import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/dashboard/AppShell";
import QrStudio from "@/components/qr/QrStudio";

export const metadata: Metadata = {
  title: "استوديو QR",
  robots: { index: true, follow: true },
};

export default async function QrStudioPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <div className="mb-6">
        <h1 className="text-2xl font-black">استوديو QR Codes</h1>
        <p className="mt-1 text-sm text-t3">أنشئ رموز QR حقيقية قابلة للتحميل والحفظ.</p>
      </div>
      <QrStudio />
    </AppShell>
  );
}
