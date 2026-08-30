"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/components/Toast";

const sections = [
  { id: "profile", label: "الملف الشخصي", icon: "👤" },
  { id: "account", label: "الحساب والأمان", icon: "🔐" },
  { id: "notifications", label: "الإشعارات", icon: "🔔" },
  { id: "appearance", label: "المظهر", icon: "🎨" },
  { id: "billing", label: "الباقة والفوترة", icon: "💳" },
  { id: "usage", label: "الاستخدام", icon: "📦" },
  { id: "api", label: "مفاتيح API", icon: "🔑" },
  { id: "sessions", label: "الجلسات النشطة", icon: "💻" },
  { id: "domain", label: "Domain مخصص", icon: "🌐" },
  { id: "danger", label: "منطقة الخطر", icon: "⚠️" },
];

type NotifPrefs = { email: boolean; push: boolean; sms: boolean };
type Prefs = {
  theme?: string;
  notif?: NotifPrefs;
  domain?: string;
  branding?: boolean;
};

type Sess = { id: string; createdAt: string; expiresAt: string; ip: string | null; userAgent: string | null; current: boolean };
type ApiK = { id: string; name: string; prefix: string; lastUsed: string | null; createdAt: string };
type Invoice = { id: string; date: string; plan: string; amount: number; currency: string; status: string };
type Billing = {
  plan: string;
  planExpiresAt: string | null;
  paymentMode: string;
  invoices: Invoice[];
  limits: { bioPages: number; links: number; qr: number };
};

export default function SettingsContent({
  user,
  usage = { pages: 1, links: 0, qr: 0 },
}: {
  user: { username: string; name: string; email: string; bio?: string | null; plan?: string | null };
  usage?: { pages: number; links: number; qr: number };
}) {
  const { toast } = useToast();
  const [active, setActive] = useState("profile");
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [prefs, setPrefs] = useState<Prefs>({ theme: "aurora", notif: { email: true, push: true, sms: false }, domain: "" });
  const [keys, setKeys] = useState<ApiK[]>([]);
  const [sessions, setSessions] = useState<Sess[]>([]);
  const [newKey, setNewKey] = useState("");
  const [domainInput, setDomainInput] = useState("");
  const [billing, setBilling] = useState<Billing | null>(null);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorSecret, setTwoFactorSecret] = useState("");
  const [twoFactorUri, setTwoFactorUri] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");

  const loadPrefs = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setPrefs({ theme: "aurora", notif: { email: true, push: true, sms: false }, domain: "", ...data.preferences });
        setDomainInput(data.preferences?.domain ?? "");
      }
    } catch {}
  };

  const loadBilling = async () => {
    const res = await fetch("/api/billing");
    if (res.ok) {
      const data = await res.json();
      setBilling(data);
      setTwoFactorEnabled(data.twoFactorEnabled ?? false);
    } else {
      setBilling({ plan: user.plan ?? "FREE", planExpiresAt: null, paymentMode: "demo", invoices: [], limits: { bioPages: 3, links: 10, qr: 3 } });
    }
  };

  useEffect(() => {
    loadPrefs();
    loadBilling();
    fetch("/api/api-keys").then((r) => r.ok && r.json()).then((d) => d?.keys && setKeys(d.keys)).catch(() => {});
    fetch("/api/sessions").then((r) => r.ok && r.json()).then((d) => d?.sessions && setSessions(d.sessions)).catch(() => {});
  }, []);

  async function savePrefs(extra?: Record<string, unknown>) {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: prefs.theme, notif: prefs.notif, domain: domainInput, branding: true, ...extra }),
      });
      if (!res.ok) throw new Error("تعذر الحفظ");
      toast("تم حفظ الإعدادات");
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر الحفظ", "error");
    } finally {
      setSaving(false);
    }
  }

  async function saveProfile() {
    setSaving(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bio }),
      });
      if (!res.ok) throw new Error("تعذر حفظ الملف");
      toast("تم حفظ الملف الشخصي ✅");
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر الحفظ", "error");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const currentPassword = (e.target as HTMLFormElement).currentPassword.value;
    const newPassword = (e.target as HTMLFormElement).newPassword.value;
    try {
      const res = await fetch("/api/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر التغيير");
      toast("تم تغيير كلمة المرور ✅");
      (e.target as HTMLFormElement).reset();
    } catch (err) {
      toast(err instanceof Error ? err.message : "تعذر التغيير", "error");
    }
  }

  async function enable2FA() {
    try {
      const res = await fetch("/api/2fa/enable", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر التفعيل");
      setTwoFactorSecret(data.secret);
      setTwoFactorUri(data.otpauthUrl);
      setTwoFactorEnabled(false);
      toast("امسح رمز QR وأدخل الرمز للتأكيد");
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر التفعيل", "error");
    }
  }

  async function confirm2FA() {
    try {
      const res = await fetch("/api/2fa/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: "", code: twoFactorCode }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "الرمز غير صحيح");
      setTwoFactorEnabled(true);
      setTwoFactorSecret("");
      setTwoFactorUri("");
      setTwoFactorCode("");
      toast("تم تفعيل المصادقة الثنائية ✅");
    } catch (e) {
      toast(e instanceof Error ? e.message : "الرمز غير صحيح", "error");
    }
  }

  async function disable2FA() {
    try {
      const res = await fetch("/api/2fa/disable", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: twoFactorCode }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "الرمز غير صحيح");
      setTwoFactorEnabled(false);
      setTwoFactorCode("");
      toast("تم إيقاف المصادقة الثنائية");
    } catch (e) {
      toast(e instanceof Error ? e.message : "الرمز غير صحيح", "error");
    }
  }

  async function createKey() {
    const n = window.prompt("اسم المفتاح");
    if (n === null) return;
    try {
      const res = await fetch("/api/api-keys", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: n || "مفتاح API" }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطأ");
      setNewKey(data.key.raw);
      setKeys([{ id: data.key.id, name: data.key.name, prefix: data.key.prefix, lastUsed: null, createdAt: new Date().toISOString() }, ...keys]);
      toast("تم إنشاء المفتاح — انسخه الآن");
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر الإنشاء", "error");
    }
  }

  async function removeKey(id: string) {
    await fetch(`/api/api-keys/${id}`, { method: "DELETE" });
    setKeys(keys.filter((k) => k.id !== id));
    toast("تم حذف المفتاح");
  }

  async function rotateKey(id: string) {
    try {
      const res = await fetch(`/api/api-keys/${id}`, { method: "PATCH" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "خطأ");
      setNewKey(data.key.raw);
      setKeys(keys.map((k) => (k.id === id ? { ...k, prefix: data.key.prefix } : k)));
      toast("تم إنشاء مفتاح جديد — انسخه الآن");
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر التجديد", "error");
    }
  }

  async function endSession(id: string) {
    await fetch(`/api/sessions/${id}`, { method: "DELETE" });
    setSessions(sessions.filter((s) => s.id !== id));
    toast("تم إنهاء الجلسة");
  }

  async function upgrade(plan: string) {
    try {
      const res = await fetch("/api/billing/upgrade", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "تعذر الترقية");
      toast(data.plan === "PRO" ? "تم الترقية إلى PRO ✅" : "تم تحديث الباقة ✅");
      loadBilling();
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر الترقية", "error");
    }
  }

  async function exportData() {
    try {
      const res = await fetch("/api/account");
      if (!res.ok) throw new Error("تعذر التصدير");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wasla-${user.username}-export.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("تم تصدير بياناتك ✅");
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر التصدير", "error");
    }
  }

  async function deleteAccount() {
    if (!window.confirm("هل أنت متأكد؟ سيتم حذف جميع بياناتك نهائياً ولا يمكن التراجع.")) return;
    try {
      const res = await fetch("/api/account", { method: "DELETE" });
      if (!res.ok) throw new Error("تعذر الحذف");
      toast("تم حذف الحساب");
      window.location.href = "/";
    } catch (e) {
      toast(e instanceof Error ? e.message : "تعذر الحذف", "error");
    }
  }

  const limits = billing?.limits ?? { bioPages: 3, links: 10, qr: 3 };

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <nav className="card h-fit p-3">
        <div className="space-y-1">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActive(s.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-r2 px-3 py-2 text-sm",
                active === s.id ? "bg-wasla-grad-primary text-white" : "text-t2 hover:bg-white/5"
              )}
            >
              <span>{s.icon}</span>
              {s.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="card p-6">
        {active === "profile" && (
          <Section title="الملف الشخصي">
            <div className="mb-4 flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-wasla-grad-primary text-xl font-black">{name.charAt(0)}</div>
              <div>
                <p className="font-bold">{name}</p>
                <p className="text-xs text-t3">wasla.me/{user.username}</p>
              </div>
            </div>
            <Field label="الاسم"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="نبذة"><textarea className="input min-h-[90px] resize-none" value={bio} onChange={(e) => setBio(e.target.value)} /></Field>
            <button className="btn-primary px-6 py-2.5" onClick={saveProfile} disabled={saving}>{saving ? "جارٍ…" : "حفظ الملف"}</button>
          </Section>
        )}

        {active === "account" && (
          <Section title="الحساب والأمان">
            <Field label="البريد"><input className="input" value={user.email} disabled /></Field>
            <form onSubmit={changePassword} className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="كلمة المرور الحالية"><input type="password" name="currentPassword" className="input" required /></Field>
                <Field label="كلمة المرور الجديدة"><input type="password" name="newPassword" className="input" required minLength={6} /></Field>
              </div>
              <button className="btn-primary px-6 py-2.5">تحديث كلمة المرور</button>
            </form>

            <div className="rounded-r2 border border-wasla-rim p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">المصادقة الثنائية 2FA</p>
                  <p className="text-xs text-t3">حماية إضافية لحسابك عبر تطبيق مصادقة (TOTP)</p>
                </div>
                <Toggle checked={twoFactorEnabled} onChange={twoFactorEnabled ? enable2FA : disable2FA} />
              </div>
              {twoFactorSecret && (
                <div className="mt-4 rounded-r2 bg-wasla-green/10 p-4">
                  <p className="text-xs text-t3">أدخل هذا الرمز في تطبيقك، ثم اكتب رمز 6 أرقام للتأكيد:</p>
                  <code className="mt-1 block break-all text-sm text-t1">{twoFactorSecret}</code>
                  <div className="mt-2 flex gap-2">
                    <input className="input max-w-[140px] font-mono tracking-[0.3em]" value={twoFactorCode} onChange={(e) => setTwoFactorCode(e.target.value)} maxLength={6} placeholder="000000" />
                    <button className="btn-primary px-4 py-2 text-sm" onClick={confirm2FA}>تأكيد التفعيل</button>
                  </div>
                </div>
              )}
              {twoFactorEnabled && (
                <div className="mt-3 flex items-center gap-2">
                  <input className="input max-w-[140px] font-mono tracking-[0.3em]" value={twoFactorCode} onChange={(e) => setTwoFactorCode(e.target.value)} maxLength={6} placeholder="أدخل الرمز للإيقاف" />
                  <button className="btn-ghost px-4 py-2 text-sm text-rose" onClick={disable2FA}>إيقاف</button>
                </div>
              )}
            </div>
          </Section>
        )}

        {active === "notifications" && (
          <Section title="الإشعارات">
            {(["email", "push", "sms"] as const).map((k) => (
              <div key={k} className="mb-3 flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
                <p className="text-sm">{k === "email" ? "البريد" : k === "push" ? "التطبيق" : "SMS"}</p>
                <Toggle
                  checked={(prefs.notif?.[k] ?? false)}
                  onChange={() =>
                    setPrefs({
                      ...prefs,
                      notif: { ...(prefs.notif as NotifPrefs), [k]: !prefs.notif![k] },
                    })
                  }
                />
              </div>
            ))}
            <button className="btn-primary px-6 py-2.5" onClick={() => savePrefs()}>حفظ</button>
          </Section>
        )}

        {active === "appearance" && (
          <Section title="المظهر">
            <div className="mb-4 flex flex-wrap gap-3">
              {["aurora", "mint", "amber", "rose", "sky"].map((t) => (
                <button
                  key={t}
                  onClick={() => setPrefs({ ...prefs, theme: t })}
                  className={cn("h-10 w-10 rounded-full border-2", prefs.theme === t ? "border-white" : "border-transparent")}
                  style={{ background: { aurora: "#7c3aed", mint: "#0d9488", amber: "#f59e0b", rose: "#e11d48", sky: "#38bdf8" }[t] as string }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
              <p className="text-sm">وضع داكن</p>
              <Toggle checked onChange={() => toast("الوضع الداكن مفعّل دائماً", "info")} />
            </div>
            <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
              <p className="text-sm">شعار «صُنع بوصلة» على الخطة المجانية</p>
              <Toggle checked={prefs.branding !== false} onChange={() => setPrefs({ ...prefs, branding: prefs.branding === false })} />
            </div>
            <button className="btn-primary px-6 py-2.5" onClick={() => savePrefs()}>حفظ</button>
          </Section>
        )}

        {active === "billing" && (
          <Section title="الباقة والفوترة">
            <div className="rounded-r2 border border-wasla-vl-2 bg-wasla-deep/50 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold">الخطة الحالية: {billing?.plan ?? user.plan ?? "FREE"}</p>
                  <p className="mt-1 text-sm text-t3">
                    {limits.bioPages} صفحات · {limits.links} روابط · {limits.qr} QR{billing?.planExpiresAt ? ` · حتى ${new Date(billing.planExpiresAt).toLocaleDateString("ar")}` : ""}
                  </p>
                </div>
                {billing?.paymentMode === "demo" && <span className="rounded-full bg-wasla-amber/15 px-3 py-1 text-xs text-wasla-amber">وضع تجريبي</span>}
              </div>
            </div>

            {billing?.plan !== "PRO" && billing?.plan !== "BUSINESS" && (
              <div className="mt-4 flex flex-wrap gap-3">
                <button className="btn-primary px-6 py-2.5" onClick={() => upgrade("PRO")}>ترقية إلى PRO</button>
                {(billing?.plan === "FREE" || billing?.plan === "STARTER") && (
                  <button className="btn-ghost px-6 py-2.5" onClick={() => upgrade(billing?.plan === "STARTER" ? "BUSINESS" : "STARTER")}>
                    {billing?.plan === "STARTER" ? "ترقية إلى BUSINESS" : "البدء بـ STARTER"}
                  </button>
                )}
              </div>
            )}

            {(billing?.invoices?.length ?? 0) > 0 && (
              <div className="mt-4 overflow-hidden rounded-r2 border border-wasla-rim">
                <table className="w-full text-sm">
                  <thead className="bg-white/5 text-t3">
                    <tr><th className="px-4 py-2 text-start">التاريخ</th><th className="px-4 py-2 text-start">الباقة</th><th className="px-4 py-2 text-end">المبلغ</th><th className="px-4 py-2 text-end">الحالة</th></tr>
                  </thead>
                  <tbody>
                    {(billing?.invoices ?? []).map((inv) => (
                      <tr key={inv.id} className="border-t border-wasla-rim">
                        <td className="px-4 py-2">{new Date(inv.date).toLocaleDateString("ar")}</td>
                        <td className="px-4 py-2">{inv.plan}</td>
                        <td className="px-4 py-2 text-end font-mono">{inv.amount} {inv.currency}</td>
                        <td className="px-4 py-2 text-end text-wasla-green">{inv.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Section>
        )}

        {active === "usage" && (
          <Section title="الاستخدام">
            <UsageBar label="صفحات Bio" used={usage.pages} total={limits.bioPages} />
            <UsageBar label="روابط مختصرة" used={usage.links} total={limits.links} />
            <UsageBar label="QR Codes" used={usage.qr} total={limits.qr} />
          </Section>
        )}

        {active === "api" && (
          <Section title="مفاتيح API">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-t3">أنشئ مفاتيح للوصول البرمجي إلى روابطك.</p>
              <button className="btn-primary px-4 py-2 text-sm" onClick={createKey}>إنشاء مفتاح</button>
            </div>
            {newKey && (
              <div className="mb-4 rounded-r2 border border-wasla-green/40 bg-wasla-green/10 p-4">
                <p className="text-xs text-t3">انسخ المفتاح الآن — لن يُعرض مرة أخرى:</p>
                <div className="mt-2 flex items-center gap-2">
                  <code className="flex-1 overflow-x-auto text-sm text-t1">{newKey}</code>
                  <button className="btn-ghost px-3 py-1 text-xs" onClick={() => navigator.clipboard.writeText(newKey)}>نسخ</button>
                </div>
              </div>
            )}
            <div className="space-y-3">
              {keys.map((k) => (
                <div key={k.id} className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
                  <div>
                    <p className="text-sm font-bold">{k.name}</p>
                    <p className="font-mono text-xs text-t3">wasla_{k.prefix}…</p>
                    <p className="text-xs text-t4">آخر استخدام: {k.lastUsed ?? "لا يوجد"}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="text-xs text-t3 hover:text-t1" onClick={() => rotateKey(k.id)}>تجديد</button>
                    <button className="text-xs text-rose" onClick={() => removeKey(k.id)}>حذف</button>
                  </div>
                </div>
              ))}
              {keys.length === 0 && <p className="text-sm text-t3">لا توجد مفاتيح بعد.</p>}
            </div>
          </Section>
        )}

        {active === "sessions" && (
          <Section title="الجلسات النشطة">
            {sessions.map((s) => (
              <SessionRow key={s.id} device={s.userAgent || "جهاز آخر"} location={s.ip || "—"} now={s.current} onEnd={() => endSession(s.id)} />
            ))}
            {sessions.length === 0 && <p className="text-sm text-t3">لا توجد جلسات مسجلة.</p>}
          </Section>
        )}

        {active === "domain" && (
          <Section title="Domain مخصص">
            <Field label="المجال">
              <input className="input" placeholder="yourdomain.com" value={domainInput} onChange={(e) => setDomainInput(e.target.value)} />
            </Field>
            <div className="mt-4 rounded-r2 border border-wasla-rim p-4 text-sm text-t3">
              أضف سجل <span className="font-mono text-t1">CNAME</span> يشير إلى <span className="font-mono text-t1">wasla.me</span> لتفعيل المجال.
            </div>
            <button className="btn-primary px-6 py-2.5" onClick={() => savePrefs()}>حفظ المجال</button>
          </Section>
        )}

        {active === "danger" && (
          <Section title="منطقة الخطر">
            <DangerRow label="تصدير بياناتي" desc="نزّل نسخة من بياناتك بصيغة JSON" action="تصدير" onClick={exportData} />
            <DangerRow label="حذف الحساب نهائياً" desc="لا يمكن التراجع عن هذه العملية" action="حذف" danger onClick={deleteAccount} />
          </Section>
        )}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="animate-fade-up"><h2 className="mb-5 text-xl font-black">{title}</h2><div className="space-y-4">{children}</div></div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}
function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} className={cn("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-wasla-violet-2" : "bg-white/10")}>
      <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all", checked ? "right-0.5" : "right-[22px]")} />
    </button>
  );
}
function UsageBar({ label, used, total }: { label: string; used: number; total: number }) {
  const unlimited = total >= 999_999;
  const pct = unlimited ? 100 : Math.min(100, (used / Math.max(1, total)) * 100);
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm"><span>{label}</span><span className="font-mono text-t3">{unlimited ? "غير محدود" : `${used}/${total}`}</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-wasla-grad-primary" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
function SessionRow({ device, location, now, onEnd }: { device: string; location: string; now?: boolean; onEnd: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
      <div><p className="text-sm font-bold">{device}{now && " (هذا الجهاز)"}</p><p className="text-xs text-t3">{location}</p></div>
      {!now && <button className="text-xs text-rose" onClick={onEnd}>إنهاء</button>}
    </div>
  );
}
function DangerRow({ label, desc, action, danger, onClick }: { label: string; desc: string; action: string; danger?: boolean; onClick: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
      <div><p className={cn("text-sm font-bold", danger && "text-rose")}>{label}</p><p className="text-xs text-t3">{desc}</p></div>
      <button onClick={onClick} className={cn("rounded-r2 px-4 py-2 text-xs", danger ? "bg-wasla-rose/15 text-wasla-rose" : "text-t2")}>{action}</button>
    </div>
  );
}
