"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ONBOARDING_GOALS, BIO_THEMES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/Toast";
import { LogoMark } from "@/components/Logo";

type Step = 0 | 1 | 2 | 3;

const STEPS = ["الهدف", "حسابك", "لصفحتك", "اللمسات الأخيرة"];

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>(0);
  const [goal, setGoal] = useState("");
  const [form, setForm] = useState({
    username: params.get("username") ?? "",
    name: "",
    email: "",
    password: "",
    bio: "",
    theme: "aurora",
  });
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (params.get("username")) setForm((f) => ({ ...f, username: params.get("username") ?? "" }));
  }, [params]);

  const bioPreview = useMemo(() => {
    if (form.bio.trim().length > 10) {
      return form.bio;
    }
    if (goal === "creator") return "أهلاً! أنا أصنع محتوى يهتم بالتفاصيل. تابعني على كل المنصات ولا تفوّت جديدي.";
    if (goal === "store") return "مرحباً! متجرك القريب من قلبك — منتجات مختارة بعناية، وشحن يصل إليك.";
    return "أهلاً بك في صفحتي! كل روابطي وخدماتي في مكان واحد.";
  }, [form.bio, goal]);

  async function generateBio() {
    if (!form.bio.trim()) {
      return toast("اكتب وصفاً في الحقل أولاً", "error");
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate-bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: form.bio, goal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر التوليد");
      setForm((f) => ({ ...f, bio: data.bio.text }));
      setGenerated(true);
      toast("تم توليد النبذة");
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر التوليد", "error");
    } finally {
      setGenerating(false);
    }
  }

  function next() {
    if (step === 0 && !goal) return toast("اختر هدفاً للمتابعة", "error");
    if (step === 1) {
      if (form.username.trim().length < 3) return toast("اسم المستخدم قصير", "error");
      if (form.email.trim().length < 5) return toast("أدخل بريداً صحيحاً", "error");
      if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password))
        return toast("كلمة المرور 8 أحرف على الأقل وتحتوي حرفاً ورقماً", "error");
    }
    setStep((s) => Math.min(s + 1, 3) as Step);
  }

  async function submit() {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, goal, bio: bioPreview }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر التسجيل");
      toast("تم إنشاء حسابك بنجاح 🎉");
      router.push("/dashboard");
    } catch (e) {
      toast(e instanceof Error ? e.message : "حدث خطأ", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card p-6 md:p-10">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {STEPS.map((s, i) => (
            <div key={s} className="flex flex-1 flex-col items-center gap-2">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border text-sm",
                  i <= step ? "border-wasla-vl-2 bg-wasla-grad-primary text-white" : "border-wasla-rim text-t4"
                )}
              >
                {i + 1}
              </div>
              <span className={cn("text-xs", i <= step ? "text-t1" : "text-t4")}>{s}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/5">
          <div className="h-full bg-wasla-grad-primary transition-all duration-500" style={{ width: `${((step + 1) / 4) * 100}%` }} />
        </div>
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-black">ما هدفك من وصلة؟</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {ONBOARDING_GOALS.map((g) => (
              <button
                key={g.id}
                onClick={() => setGoal(g.id)}
                className={cn(
                  "card p-5 text-right transition-all",
                  goal === g.id ? "border-wasla-vl-2 shadow-glow" : "hover:border-wasla-rim-2"
                )}
              >
                <div className="font-bold">{g.title}</div>
                <div className="mt-1 text-sm text-t3">{g.desc}</div>
              </button>
            ))}
          </div>
          <div className="flex justify-end"><button className="btn-primary px-6 py-2.5" onClick={next}>متابعة</button></div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-black">أنشئ حسابك</h2>
          <div>
            <label className="label">اسم المستخدم</label>
            <div className="input flex items-center gap-1">
              <span className="font-mono text-t3">wasla.me/</span>
              <input className="w-full bg-transparent outline-none" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">الاسم الكامل</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">البريد الإلكتروني</label>
              <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">كلمة المرور</label>
            <input type="password" className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="flex justify-between">
            <button className="btn-ghost px-5 py-2.5" onClick={() => setStep(0)}>السابق</button>
            <button className="btn-primary px-6 py-2.5" onClick={next}>متابعة</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-black">وصف نفسك والمساعد يصيغ صفحتك</h2>
          <textarea
            className="input min-h-[110px] resize-none"
            placeholder="مثال: أنا مصور فوتوغرافي في صنعاء، ساعدني في كتابة نبذة قصيرة لصفحتي"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
          <button className="btn-ghost px-5 py-2.5 text-sm" onClick={generateBio} disabled={generating}>
            {generating ? "… جارٍ التوليد" : generated ? "✦ توليد من جديد" : "✦ توليد صياغة جاهزة"}
          </button>
          {generated && (
            <div className="rounded-r3 border border-wasla-vl-2 bg-wasla-deep/50 p-5">
              <p className="mb-3 text-xs text-t3">معاينة الصفحة:</p>
              <div className="flex flex-col items-center gap-3 rounded-r2 bg-wasla-card p-5 text-center">
                <div className="h-12 w-12 rounded-full bg-wasla-grad-primary" />
                <p className="font-bold">{form.name || "مستخدِم وصلة"}</p>
                <p className="text-sm leading-relaxed text-t2">{bioPreview}</p>
                <div className="mt-2 w-full space-y-2">
                  <div className="btn-ghost w-full py-2 text-xs">روابطي</div>
                  <div className="btn-ghost w-full py-2 text-xs">تواصل معي</div>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-between">
            <button className="btn-ghost px-5 py-2.5" onClick={() => setStep(1)}>السابق</button>
            <button className="btn-primary px-6 py-2.5" onClick={next}>متابعة</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <h2 className="text-2xl font-black">اللمسات الأخيرة</h2>
          <div>
            <label className="label">اختر مظهر صفحتك</label>
            <div className="grid grid-cols-4 gap-3">
              {BIO_THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setForm({ ...form, theme: t.id })}
                  className={cn("card flex flex-col items-center gap-2 p-4", form.theme === t.id && "border-wasla-vl-2 shadow-glow")}
                >
                  <span className="h-8 w-8 rounded-full" style={{ background: t.color }} />
                  <span className="text-xs">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-r3 border border-wasla-rim bg-wasla-deep/40 p-5">
            <div className="mb-2 flex items-center gap-2 text-sm text-t3">
              <LogoMark size={18} /> ملخص الحساب
            </div>
            <div className="grid gap-1 text-sm text-t2">
              <span>wasla.me/{form.username || "username"}</span>
              <span>{form.email}</span>
            </div>
          </div>
          <div className="flex justify-between">
            <button className="btn-ghost px-5 py-2.5" onClick={() => setStep(2)}>السابق</button>
            <button className="btn-primary px-8 py-2.5" onClick={submit} disabled={loading}>
              {loading ? "جارٍ الإنشاء…" : "أنشئ حسابي 🎉"}
            </button>
          </div>
          <p className="text-center text-xs text-t4">بالإنشاء فأنت توافق على شروط الاستخدام.</p>
        </div>
      )}
    </div>
  );
}
