"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/Toast";

export function LoginForm() {
  const router = useRouter();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [twoFactor, setTwoFactor] = useState(false);
  const [pendingUser, setPendingUser] = useState("");
  const [code, setCode] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر الدخول");
      if (data.twoFactorRequired) {
        setTwoFactor(true);
        setPendingUser(data.pendingUser);
        toast("أدخل رمز المصادقة الثنائية", "info");
        return;
      }
      toast("تم تسجيل الدخول بنجاح");
      router.push("/dashboard");
    } catch (err) {
      toast(err instanceof Error ? err.message : "حدث خطأ", "error");
    } finally {
      setLoading(false);
    }
  }

  async function verify2FA(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/2fa/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: pendingUser, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "الرمز غير صحيح");
      toast("تم تسجيل الدخول بنجاح");
      router.push("/dashboard");
    } catch (err) {
      toast(err instanceof Error ? err.message : "حدث خطأ", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={twoFactor ? verify2FA : submit} className="space-y-4">
      {twoFactor ? (
        <>
          <div>
            <label className="label">رمز المصادقة الثنائية</label>
            <input className="input font-mono tracking-[0.3em]" value={code} onChange={(e) => setCode(e.target.value)} maxLength={6} placeholder="000000" autoFocus />
            <p className="mt-1 text-xs text-t3">أدخل الرمز المكوّن من 6 أرقام من تطبيق المصادقة.</p>
          </div>
          <button className="btn-primary w-full py-3" disabled={loading}>
            {loading ? "جارٍ التحقق…" : "تحقق ودخول"}
          </button>
          <button type="button" className="w-full text-center text-xs text-t3 hover:text-t1" onClick={() => { setTwoFactor(false); setCode(""); }}>
            العودة للإدخال
          </button>
        </>
      ) : (
        <>
          <div>
            <label className="label">البريد أو اسم المستخدم</label>
            <input className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
          </div>
          <div>
            <label className="label">كلمة المرور</label>
            <input type="password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn-primary w-full py-3" disabled={loading}>
            {loading ? "جارٍ الدخول…" : "دخول"}
          </button>
        </>  
      )}
      <p className="text-center text-sm text-t3">
        ليس لديك حساب؟{" "}
        <a href="/register" className="text-wasla-orchid hover:underline">أنشئ حساباً مجانياً</a>
      </p>
      <p className="text-center text-xs text-t3">
        <a href="/forgot-password" className="text-t2 hover:text-t1">نسيت كلمة المرور؟</a>
      </p>
    </form>
  );
}
