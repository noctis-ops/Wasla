"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { cn } from "@/lib/utils";

const links = [
  { href: "/#features", label: "المزايا" },
  { href: "/tools", label: "الأدوات" },
  { href: "/pricing", label: "التسعير" },
  { href: "/#faq", label: "الأسئلة" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-wasla-rim bg-wasla-void/80 backdrop-blur-xl" : "bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Logo />
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-t2 transition-colors hover:text-t1">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/login" className="btn-ghost px-4 py-2 text-sm">
            دخول
          </Link>
          <Link href="/register" className="btn-primary px-4 py-2 text-sm">
            ابدأ مجاناً
          </Link>
        </div>
      </div>
    </header>
  );
}
