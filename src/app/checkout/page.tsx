import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { PageShell } from "@/components/PageShell";
import { CheckoutContent } from "@/components/checkout/CheckoutContent";

export const metadata: Metadata = {
  title: "إتمام الاشتراك",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/checkout");
  return (
    <PageShell>
      <CheckoutContent username={user.username} plan={user.plan} />
    </PageShell>
  );
}
