import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/dashboard/AppShell";
import BioEditor from "@/components/bio/BioEditor";

export const metadata: Metadata = {
  title: "محرر Bio Link",
  robots: { index: false, follow: false },
};

export default async function BioEditorPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black">محرر Bio Link</h1>
          <p className="mt-1 text-sm text-t3">أضف مكوّنات، اسحب لإعادة الترتيب، واحفظ صفحتك حقيقياً.</p>
        </div>
        <Link href={`/${user.username}`} target="_blank" className="btn-ghost px-4 py-2 text-sm">معاينة الصفحة ↗</Link>
      </div>
      <BioEditor username={user.username} />
    </AppShell>
  );
}
