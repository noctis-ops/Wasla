"use client";

import { useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/Toast";

export function ForgotForm() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [devLink, setDevLink] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "حدث خطأ");
      setDevLink(data.devLink ?? "");
      toast("تم إرسال رابط إعادة التعيين (إن وُجد الحساب)");
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر الإرسال", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="label">البريد الإلكتروني</label>
        <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <button className="btn-primary w-full py-3" disabled={loading}>{loading ? "جارٍ…" : "إرسال الرابط"}</button>
      <p className="text-center text-xs text-t4"><Link href="/register" className="text-wasla-orchid">إنشاء حساب جديد</Link></p>
      {devLink && (
        <div className="rounded-r2 border border-wasla-green/40 bg-wasla-green/10 p-3 text-xs text-t2">
          <p>وضع التطوير — رابط إعادة التعيين:</p>
          <a href={devLink} className="mt-1 block break-all text-wasla-orchid underline">{devLink}</a>
        </div>
      )}
    </form>
  );
}
