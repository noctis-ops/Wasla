import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/auth/ForgotForm";

export const metadata: Metadata = { title: "استعادة كلمة المرور", robots: { index: false, follow: false } };

export default function ForgotPage() {
  return (
    <div className="grain relative flex min-h-screen items-center justify-center px-4">
      <div className="orb left-[-80px] top-[-60px] h-[280px] w-[280px] bg-wasla-violet/25" />
      <main className="relative z-10 w-full max-w-md">
        <Link href="/login" className="mb-4 block text-sm text-t3 hover:text-t1">→ العودة لدخول</Link>
        <div className="card p-8">
          <h1 className="mb-2 text-2xl font-black">استعادة كلمة المرور</h1>
          <p className="mb-6 text-sm text-t3">أدخل بريدك وسنرسل لك رابط إعادة التعيين.</p>
          <ForgotForm />
        </div>
      </main>
    </div>
  );
}
