"use client";

import { useEffect, useState } from "react";

type Overview = {
  users: number;
  links: number;
  qrCodes: number;
  events: number;
  mrr: number;
  planDist: Record<string, number>;
  lastEventAt: string | null;
  adminEmail: string;
};

export default function OwnerDashboard({ user }: { user: { email: string } }) {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/owner/overview")
      .then(async (r) => {
        if (r.status === 401) setError("سجّل الدخول أولاً.");
        else if (r.status === 403) setError("غير مصرح لك بالوصول إلى لوحة المالك.");
        else setData(await r.json());
      })
      .catch(() => setError("تعذر تحميل البيانات"));
  }, []);

  return (
    <div className="mx-auto max-w-3xl py-16 px-6">
      <span className="chip">👑 لوحة المؤسس</span>
      <h1 className="mt-3 text-3xl font-black">نظرة على النمو والإيراد</h1>
      <p className="mt-2 text-sm text-t3">بيانات حية من قاعدة البيانات — تُحدَّث عند كل زيارة.</p>

      {error && <p className="mt-6 rounded-r2 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}
      {!data && !error && <p className="mt-6 text-sm text-t3">جارِ التحقق من الوصول…</p>}

      {data && (
        <div className="mt-6 space-y-4">
          <div className="rounded-r2 bg-wasla-deep/60 p-4 font-mono text-sm text-t2">
            <p>بريد المؤسس: <span className="text-wasla-green">{data.adminEmail}</span></p>
            <p className="mt-1 text-t3">آخر حدث تحليلات: {data.lastEventAt ? new Date(data.lastEventAt).toLocaleString("ar") : "لا يوجد بعد"}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Metric label="المستخدمون" value={data.users.toLocaleString("ar")} />
            <Metric label="الروابط المنشأة" value={data.links.toLocaleString("ar")} />
            <Metric label="رموز QR" value={data.qrCodes.toLocaleString("ar")} />
            <Metric label="الأحداث التحليلية" value={data.events.toLocaleString("ar")} />
            <Metric label="الإيراد الشهري التقديري (MRR)" value={`$${data.mrr.toLocaleString("en-US")}`} wide />
            <Metric label="توزيع الخطط المدفوعة" value={Object.entries(data.planDist).map(([k, v]) => `${k}: ${v}`).join(" · ") || "—"} wide />
          </div>
          <p className="text-xs text-t3">
            الإيراد تقديري = عدد المشتركين لكل خطة × سعرها الشهري. اربط Stripe/فوترة فعلية لاحقاً لأرقام دقيقة.
          </p>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`rounded-r2 border border-wasla-rim/40 bg-white/2 p-4 ${wide ? "sm:col-span-2" : ""}`}>
      <p className="text-xs text-t3">{label}</p>
      <p className="mt-1 font-mono text-lg font-bold text-t1">{value}</p>
    </div>
  );
}
