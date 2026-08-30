import { cn } from "@/lib/utils";

/**
 * علامة «وصلة» — الشعار المعتمد المطابق للمرجع.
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
          <stop offset="0%" stopColor="#b45cff" />
          <stop offset="55%" stopColor="#8f2cf0" />
          <stop offset="100%" stopColor="#6d1fd6" />
        </linearGradient>
        <radialGradient id="wasla-logo-glow" cx="50%" cy="50%" r="52%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="512" height="512" rx="128" fill="url(#wasla-logo-bg)" />
      <rect width="512" height="512" rx="128" fill="url(#wasla-logo-glow)" />
      <g fill="none" stroke="#ffffff" strokeWidth="40" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="192" cy="234" r="90" />
        <circle cx="344" cy="214" r="74" />
        <path d="M352 290 C340 332 304 356 270 342 C246 332 254 306 280 306" />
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
