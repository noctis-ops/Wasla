"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/Toast";

export default function ReferralContent({ username }: { username: string }) {
  const { toast } = useToast();
  const [url, setUrl] = useState("");

  useEffect(() => {
    fetch("/api/referral").then((r) => r.json()).then((d) => setUrl(d.referralUrl ?? `?ref=${username}`)).catch(() => {});
  }, [username]);

  const code = username;

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    toast("تم النسخ ✅");
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black">برنامج الإحالة</h1>
        <p className="mt-1 text-sm text-t3">ادعُ أصدقاءك واكسب مزايا إضافية.</p>
      </div>

      <div className="card p-6">
        <p className="mb-2 text-sm font-bold">رابطك الخاص</p>
        <div className="flex flex-wrap items-center gap-2 rounded-r2 border border-wasla-rim p-2">
          <code className="flex-1 overflow-x-auto px-3 py-2 text-sm text-t2">{url || "جارٍ التحميل…"}</code>
          <button className="btn-primary px-4 py-2 text-sm" onClick={() => copy(url)}>نسخ</button>
        </div>
        <p className="mt-2 text-xs text-t3">كود الإحالة: <span className="font-mono text-t1">{code}</span></p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Stat label="أصدقاء دعوتهم" value="0" />
        <Stat label="مكافآتك" value="0" />
        <Stat label="الحالة" value="نشطة" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          { n: "01", title: "شارك رابطك", desc: "أرسله عبر واتساب أو سوشيال." },
          { n: "02", title: "أصدقاؤك يسجّلون", desc: "يبدأون مجاناً برابطك." },
          { n: "03", title: "تكسب الاثنان", desc: "تحصلان معاً على مزايا إضافية." },
        ].map((s) => (
          <div key={s.n} className="card p-6">
            <span className="font-mono text-3xl font-bold text-wasla-vl-2">{s.n}</span>
            <h3 className="mt-3 font-bold">{s.title}</h3>
            <p className="mt-1 text-sm text-t3">{s.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-5 text-center">
      <div className="text-2xl font-black gradient-text">{value}</div>
      <div className="mt-1 text-xs text-t3">{label}</div>
    </div>
  );
}
