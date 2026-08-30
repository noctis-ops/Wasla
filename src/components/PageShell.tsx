import type { ReactNode } from "react";
import { SiteNav } from "./SiteNav";
import { SiteFooter } from "./SiteFooter";

export function PageShell({
  children,
  showFooter = true,
  fullBleed = false,
}: {
  children: ReactNode;
  showFooter?: boolean;
  fullBleed?: boolean;
}) {
  return (
    <div className="grain relative min-h-screen">
      <div className="orb left-[-100px] top-[-80px] h-[300px] w-[300px] bg-wasla-violet/25" />
      <div className="orb right-[-120px] top-[200px] h-[360px] w-[360px] bg-wasla-teal/20" style={{ animationDelay: "-5s" }} />
      <SiteNav />
      <main className={fullBleed ? "" : "relative z-10 mx-auto w-full max-w-6xl px-4"}>{children}</main>
      {showFooter && <SiteFooter />}
    </div>
  );
}
