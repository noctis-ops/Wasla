import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ResetForm } from "@/components/auth/ResetForm";

export const metadata: Metadata = { title: "إعادة تعيين كلمة المرور", robots: { index: false, follow: false } };

export default function ResetPage() {
  return (
    <div className="grain relative flex min-h-screen items-center justify-center px-4">
      <div className="orb left-[-80px] top-[-60px] h-[280px] w-[280px] bg-wasla-violet/25" />
      <main className="relative z-10 w-full max-w-md">
        <Link href="/login" className="mb-4 block text-sm text-t3 hover:text-t1">→ العودة لدخول</Link>
        <div className="card p-8">
          <h1 className="mb-6 text-2xl font-black">تعيين كلمة مرور جديدة</h1>
          <Suspense fallback={<p className="text-sm text-t3">جارٍ التحميل…</p>}>
            <ResetForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
