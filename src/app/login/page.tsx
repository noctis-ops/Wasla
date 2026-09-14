import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="grain relative flex min-h-screen items-center justify-center px-4">
      <div className="orb left-[-80px] top-[-60px] h-[280px] w-[280px] bg-wasla-violet/25" />
      <main className="relative z-10 w-full max-w-md">
        <Link href="/" className="mb-4 block text-sm text-t3 hover:text-t1">→ العودة للرئيسية</Link>
        <div className="card p-8">
          <h1 className="mb-6 text-2xl font-black">مرحباً من جديد 👋</h1>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
