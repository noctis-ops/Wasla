"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/components/Toast";

export function ResetForm() {
  const { toast } = useToast();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حدث خطأ");
      toast("تم تغيير كلمة المرور ✅");
      router.push("/login");
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر التغيير", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {!token && <p className="text-sm text-t3">رابط غير صالح — أعد طلب الاستعادة من صفحة الدخول.</p>}
      <div>
        <label className="label">كلمة المرور الجديدة</label>
        <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required disabled={!token} />
      </div>
      <button className="btn-primary w-full py-3" disabled={loading || !token}>{loading ? "جارٍ…" : "حفظ كلمة المرور"}</button>
    </form>
  );
}
