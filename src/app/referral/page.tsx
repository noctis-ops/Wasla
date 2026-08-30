import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AppShell } from "@/components/dashboard/AppShell";
import ReferralContent from "@/components/referral/ReferralContent";

export const metadata: Metadata = {
  title: "برنامج الإحالة",
  robots: { index: false, follow: false },
};

export default async function ReferralPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return (
    <AppShell user={{ id: user.id, username: user.username, name: user.name, email: user.email, plan: user.plan }}>
      <ReferralContent username={user.username} />
    </AppShell>
  );
}
