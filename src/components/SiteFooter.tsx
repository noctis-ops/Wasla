import Link from "next/link";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-wasla-rim bg-wasla-deep/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-t3">
            منصة عربية تجمع روابطك وأدواتك الرقمية في مكان واحد — بجمال وسهولة.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold text-t1">المنتج</h4>
          <ul className="space-y-2 text-sm text-t2">
            <li><Link href="/#features" className="hover:text-t1">المزايا</Link></li>
            <li><Link href="/pricing" className="hover:text-t1">التسعير</Link></li>
            <li><Link href="/tools" className="hover:text-t1">الأدوات</Link></li>
            <li><Link href="/qr-studio" className="hover:text-t1">استوديو QR</Link></li>
            <li><Link href="/docs" className="hover:text-t1">الأسئلة الشائعة</Link></li>
            <li><Link href="/referral" className="hover:text-t1">الإحالات</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold text-t1">الشركة</h4>
          <ul className="space-y-2 text-sm text-t2">
            <li><a href="/#about" className="hover:text-t1">من نحن</a></li>
            <li><a href="/docs" className="hover:text-t1">مركز المساعدة</a></li>
            <li><a href="/#pricing" className="hover:text-t1">التسعير</a></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-bold text-t1">قانوني</h4>
          <ul className="space-y-2 text-sm text-t2">
            <li><Link href="/terms" className="hover:text-t1">شروط الاستخدام</Link></li>
            <li><Link href="/privacy" className="hover:text-t1">سياسة الخصوصية</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-wasla-rim">
        <p className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-t4">
          © 2026 وصلة · WASLA — جميع الحقوق محفوظة. صُنع بحب في اليمن والعالم العربي.
        </p>
      </div>
    </footer>
  );
}
