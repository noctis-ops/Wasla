import { cn } from "@/lib/utils";

/**
 * علامة «وصلة» — أيقونة تطبيق مسطحة.
 * القاعدة: النص العربي «وصلة» يبقى بعنصر HTML منفصل، و SVG يحمل العلامة فقط
 * (لانهاية مترابطة + واو عربية) بدون أي <text>.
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
        <linearGradient id="wasla-logo-bg" x1="18%" y1="12%" x2="88%" y2="92%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="45%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="wasla-logo-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ede9fe" />
        </linearGradient>
        <radialGradient id="wasla-logo-glow" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.30" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.10" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="512" height="512" rx="116" fill="url(#wasla-logo-bg)" />
      <rect width="512" height="512" rx="116" fill="url(#wasla-logo-glow)" />
      <g
        fill="none"
        stroke="url(#wasla-logo-stroke)"
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="198" cy="220" r="68" />
        <circle cx="320" cy="212" r="68" />
        <path d="M318 278 C322 318 300 356 256 358 C220 360 202 338 216 320 C230 302 254 306 252 326" />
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
