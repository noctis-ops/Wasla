"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/Toast";

export type DashboardUser = {
  id: string;
  username: string;
  name: string;
  email: string;
  plan: string;
};

type NavItem = { label: string; href: string; icon: string; soon?: boolean };

const mainNav: NavItem[] = [
  { label: "لوحة التحكم", href: "/dashboard", icon: "🏠" },
  { label: "محرر Bio", href: "/bio-editor", icon: "🧩" },
  { label: "الروابط", href: "/links", icon: "🔗" },
  { label: "استوديو QR", href: "/qr-studio", icon: "📱" },
  { label: "التحليلات", href: "/analytics", icon: "📊" },
];

const toolsNav: NavItem[] = [
  { label: "الأدوات المجانية", href: "/tools", icon: "🧰" },
  { label: "الملفات", href: "#", icon: "🗂️", soon: true },
  { label: "vCards", href: "#", icon: "💳", soon: true },
  { label: "الإحالة", href: "#", icon: "🎁", soon: true },
];

const settingsNav: NavItem[] = [
  { label: "الإعدادات", href: "/settings", icon: "⚙️" },
  { label: "الباقة", href: "/pricing", icon: "💎" },
];

export function AppShell({ user, children }: { user: DashboardUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  function renderLink(item: NavItem) {
    if (item.soon) {
      return (
        <span key={item.href} className="group flex w-full items-center gap-3 rounded-r2 px-4 py-2.5 text-sm text-t3" title="قريباً">
          <span>{item.icon}</span>
          <span className="flex-1">{item.label}</span>
          <span className="chip text-[9px]">قريباً</span>
        </span>
      );
    }
    const active = pathname === item.href || pathname.startsWith(item.href + "/");
    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          "flex w-full items-center gap-3 rounded-r2 px-4 py-2.5 text-sm transition-colors",
          active ? "bg-wasla-grad-primary text-white" : "text-t2 hover:bg-white/5 hover:text-t1"
        )}
      >
        <span>{item.icon}</span>
        {item.label}
      </Link>
    );
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast("تم تسجيل الخروج");
    router.push("/login");
  }

  return (
    <div className="grain relative min-h-screen">
      {/* Mobiles topbar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-wasla-rim bg-wasla-ink/80 px-4 backdrop-blur md:hidden">
        <button onClick={() => setOpen(true)} className="rounded-r2 border border-wasla-rim px-3 py-1.5 text-t2">☰</button>
        <Link href="/" className="text-sm text-t2">الخروج</Link>
      </header>

      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 flex w-72 flex-col border-l border-wasla-rim bg-wasla-ink transition-transform duration-300 md:translate-x-0",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        <div className="flex items-center justify-between p-4">
          <Logo size={34} />
          <button onClick={() => setOpen(false)} className="rounded-r2 border border-wasla-rim px-2 py-1 text-t2 md:hidden">✕</button>
        </div>

        <div className="mx-4 mb-4 flex items-center gap-3 rounded-r2 border border-wasla-rim bg-wasla-deep/50 p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-wasla-grad-primary text-sm font-bold">
            {user.name.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-bold">{user.name}</div>
            <div className="truncate text-xs text-t3">wasla.me/{user.username}</div>
          </div>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-4 pb-4">
          <div className="space-y-1">
            <p className="px-4 pb-1 text-[10px] uppercase tracking-wider text-t4">الرئيسية</p>
            {mainNav.map(renderLink)}
          </div>
          <div className="space-y-1">
            <p className="px-4 pb-1 text-[10px] uppercase tracking-wider text-t4">أدواتي</p>
            {toolsNav.map(renderLink)}
          </div>
          <div className="space-y-1">
            <p className="px-4 pb-1 text-[10px] uppercase tracking-wider text-t4">الإعدادات</p>
            {settingsNav.map(renderLink)}
          </div>
        </nav>

        <div className="p-4">
          <div className="card mb-3 p-4">
            <p className="text-sm font-bold">خطة {user.plan === "FREE" ? "مجانية" : user.plan}</p>
            <p className="mt-1 text-xs text-t3">ارتقِ لفتح كل المزايا</p>
            <Link href="/pricing" className="btn-primary mt-3 w-full py-2 text-xs">ترقية الآن</Link>
          </div>
          <button onClick={logout} className="text-sm text-t3 hover:text-rose">تسجيل الخروج</button>
        </div>
      </aside>

      {open && <div className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setOpen(false)} />}

      <main className="md:mr-72">
        <div className="min-h-screen px-4 py-8 md:px-8">{children}</div>
      </main>
    </div>
  );
}
