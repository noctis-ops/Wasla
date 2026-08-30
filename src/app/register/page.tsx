import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "أنشئ حسابك",
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div className="grain relative min-h-screen">
      <div className="orb left-[-80px] top-[-60px] h-[280px] w-[280px] bg-wasla-violet/25" />
      <main className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/" className="text-sm text-t3 hover:text-t1">→ العودة للرئيسية</Link>
          <span className="chip">إنشاء حساب · 4 خطوات</span>
        </div>
        <Suspense fallback={<div className="card p-10 text-center text-t3">جارٍ التحميل…</div>}>
          <RegisterForm />
        </Suspense>
      </main>
    </div>
  );
}
