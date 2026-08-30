import { cn } from "@/lib/utils";

/**
 * علامة «وصلة» — الشعار المعتمد المطابق للمرجع البصري.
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
          <stop offset="0%" stopColor="#d24dff" />
          <stop offset="55%" stopColor="#a121f0" />
          <stop offset="100%" stopColor="#7a16cf" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="128" fill="url(#wasla-logo-bg)" />
      <g fill="none" stroke="#ffffff" strokeWidth="38" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="198" cy="240" r="92" />
        <circle cx="346" cy="216" r="72" />
        <path d="M340 292 C322 344 280 380 240 366 C216 356 216 326 242 318 C258 313 268 324 258 336" />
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
