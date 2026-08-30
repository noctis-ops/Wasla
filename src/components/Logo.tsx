import { cn } from "@/lib/utils";

export function LogoMark({ size = 38, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="وصلة"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id="wasla-mark-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9333ea" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#wasla-mark-grad)" />
      <path
        d="M9 24C9 17.5 15 13 21 16.5 C24.5 18.5 25 23.5 27.5 26 C29.5 28 32 28.5 34 27 C37 25 39 22 39 24 C39 30.5 33 35 27 31.5 C23.5 29.5 23 24.5 20.5 22 C17.5 19 9 21 9 24Z"
        fill="none"
        stroke="white"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="3" fill="white" opacity="0.9" />
    </svg>
  );
}

export function Logo({ size = 38, className }: { size?: number; className?: string }) {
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
