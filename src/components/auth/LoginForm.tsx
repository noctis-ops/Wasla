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
      toast("تم تسجيل الدخول بنجاح");
      router.push("/dashboard");
    } catch (err) {
      toast(err instanceof Error ? err.message : "حدث خطأ", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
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
      <p className="text-center text-sm text-t3">
        ليس لديك حساب؟{" "}
        <a href="/register" className="text-wasla-orchid hover:underline">أنشئ حساباً مجانياً</a>
      </p>
    </form>
  );
}
