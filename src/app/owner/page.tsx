import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import OwnerDashboard from "@/components/owner/OwnerDashboard";

export const metadata: Metadata = { title: "لوحة المالك", robots: { index: false, follow: false } };

export default async function OwnerPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  if (adminEmail !== user.email.toLowerCase() && user.role !== "admin") redirect("/dashboard");

  return <OwnerDashboard user={{ email: user.email }} />;
}
