"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DEMO_ACTIVITY } from "@/lib/constants";
import { LogoMark } from "@/components/Logo";

export function LandingHero() {
  const [users, setUsers] = useState(12480);
  const router = useRouter();
  const [username, setUsername] = useState("");

  useEffect(() => {
    const t = setInterval(() => setUsers((u) => u + Math.floor(Math.random() * 3 + 1)), 2500);
    return () => clearInterval(t);
  }, []);

  function claim(e: React.FormEvent) {
    e.preventDefault();
    const clean = username.trim();
    router.push(`/register${clean ? `?username=${encodeURIComponent(clean)}` : ""}`);
  }

  return (
    <section className="relative flex flex-col items-center pt-16 text-center md:pt-24">
      <span className="chip mb-6">✨ منصة عربية واحدة لكل روابطك</span>
      <h1 className="max-w-4xl text-4xl leading-tight font-black sm:text-5xl md:text-6xl">
        كل روابطك وأدواتك الرقمية
        <span className="gradient-text block">في مكان واحد</span>
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-t2">
        صفحات Bio قابلة للتخصيص، روابط مختصرة ذكية، رموز QR احترافية، تحليلات متقدمة،
        وأكثر من <strong className="text-t1">115 أداة مجانية</strong> — كل ذلك بالريال اليمني وبالعربية.
      </p>

      {/* Live user counter */}
      <div className="mt-6 flex items-center gap-2 rounded-full border border-wasla-rim bg-white/3 px-4 py-2 text-sm text-t2">
        <span className="h-2 w-2 animate-pulse rounded-full bg-wasla-green" />
        <span className="font-mono font-bold text-t1">{users.toLocaleString("en")}</span>
        <span>مستخدم ينضمون إلى وصلة</span>
      </div>

      {/* Claim widget */}
      <form
        onSubmit={claim}
        className="mt-8 flex w-full max-w-xl flex-wrap items-center justify-center gap-2 rounded-r3 border border-wasla-rim bg-wasla-card/60 p-2 backdrop-blur"
      >
        <div className="flex flex-1 items-center rounded-r2 bg-white/4 px-4 py-3">
          <span className="font-mono text-t3">wasla.me/</span>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full bg-transparent text-t1 outline-none placeholder:text-t4"
            placeholder="اسمك"
            aria-label="اسم المستخدم المرغوب"
          />
        </div>
        <button type="submit" className="btn-primary px-6 py-3">
          ابدأ مجاناً
        </button>
      </form>

      {/* Live activity ticker */}
      <div className="mt-10 w-full overflow-hidden border-y border-wasla-rim bg-wasla-deep/30 py-3" dir="ltr">
        <div className="flex w-max animate-ticker gap-8 px-4" dir="rtl">
          {[...DEMO_ACTIVITY, ...DEMO_ACTIVITY].map((a, i) => (
            <span key={i} className="flex items-center gap-2 text-sm text-t3">
              <span className="h-1.5 w-1.5 rounded-full bg-wasla-violet-2" />
              {a}
            </span>
          ))}
        </div>
      </div>

      {/* Phone preview */}
      <div className="relative mt-14 hidden md:block">
        <PhoneMock />
      </div>
    </section>
  );
}

function PhoneMock() {
  return (
    <div className="relative mx-auto h-[420px] w-[250px] rounded-[36px] border border-wasla-rim-2 bg-wasla-ink p-3 shadow-2xl">
      <div className="absolute top-3 left-1/2 h-5 w-24 -translate-x-1/2 rounded-full bg-wasla-void" />
      <div className="mt-8 flex flex-col items-center gap-3 rounded-r3 bg-wasla-card p-5">
        <div className="h-16 w-16 rounded-full bg-wasla-grad-primary" />
        <p className="font-bold">صفحتي على وصلة</p>
        <p className="text-xs text-t3">صانع محتوى · صنعاء</p>
        <div className="w-full space-y-2 pt-2">
          {["YouTube", "تيك توك", "متجر", "تواصل معي"].map((b) => (
            <div key={b} className="btn-ghost w-full py-2 text-xs">
              {b}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-1 text-[9px] text-t4">
          <LogoMark size={12} /> صُنع بوصلة
        </div>
      </div>
    </div>
  );
}
