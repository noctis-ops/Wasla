import { cn } from "@/lib/utils";

/**
 * علامة «وصلة» — Flat minimalist app icon.
 * القاعدة: النص العربي «وصلة» يبقى بعنصر HTML منفصل، و SVG يحمل العلامة فقط
 * (حلقة لانهاية يسرى + رأس واو بحلقة صغرى + ذيل واو منسدل) بدون أي <text>.
 */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="وصلة"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id="wasla-logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <radialGradient id="wasla-logo-glow" cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="512" height="512" rx="120" fill="url(#wasla-logo-bg)" />
      <rect width="512" height="512" rx="120" fill="url(#wasla-logo-glow)" />
      <g fill="none" stroke="#ffffff" strokeWidth="36" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="200" cy="243" r="90" />
        <circle cx="342" cy="219" r="70" />
        <path d="M336 284 C326 332 296 368 252 364 C224 360 226 328 252 330" />
      </g>
    </svg>
  );
}

export function Logo({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <a
      href="/"
      className={cn("flex items-center gap-3 no-underline", className)}
      aria-label="وصلة — الصفحة الرئيسية"
    >
      <LogoMark size={size} />
      <span className="flex flex-col gap-[1px]">
        <span className="font-sans text-xl font-bold text-t1">وصلة</span>
        <span className="font-mono text-[9px] tracking-[3px] text-t3">WASLA</span>
      </span>
    </a>
  );
}
