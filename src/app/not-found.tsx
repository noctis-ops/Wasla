import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="grain relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="orb left-[-80px] top-[-60px] h-[280px] w-[280px] bg-wasla-violet/25" />
      <LogoMark size={72} />
      <h1 className="mt-6 text-7xl font-black gradient-text">404</h1>
      <p className="mt-2 text-2xl font-bold">هذه الصفحة غير موجودة</p>
      <p className="mt-3 max-w-md text-t2">يبدو أن الرابط الذي تحاول الوصول إليه انقطع. دعنا نعيدك إلى المسار الصحيح.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="btn-primary px-6 py-3">الصفحة الرئيسية</Link>
        <Link href="/tools" className="btn-ghost px-6 py-3">الأدوات المجانية</Link>
      </div>
    </div>
  );
}
