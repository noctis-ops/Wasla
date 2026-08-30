import { cn } from "@/lib/utils";

/**
 * علامة «وصلة» — شعار المشروع الجديد المعتمد.
 * القاعدة: النص العربي «وصلة» يبقى بعنصر HTML منفصل، و SVG يحمل العلامة فقط
 * (لانهاية متصلة + حلقة واو) بدون أي <text>.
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
          <stop offset="0%" stopColor="#b960ff" />
          <stop offset="55%" stopColor="#8e2bff" />
          <stop offset="100%" stopColor="#6a1bd0" />
        </linearGradient>
        <radialGradient id="wasla-logo-glow" cx="52%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.30" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="512" height="512" rx="126" fill="url(#wasla-logo-bg)" />
      <rect width="512" height="512" rx="126" fill="url(#wasla-logo-glow)" />
      <path
        d="M142 232
           C184 162 278 158 306 224
           C330 280 352 314 390 322
           C434 330 462 296 454 258
           C446 222 408 208 380 228
           C350 250 344 288 322 316
           C298 346 254 360 216 342
           C172 322 148 272 172 232
           C194 198 244 200 272 232
           C300 262 318 292 344 306"
        fill="none"
        stroke="#ffffff"
        strokeWidth="32"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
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
