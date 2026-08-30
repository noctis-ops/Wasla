"use client";

import { useState } from "react";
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

export default function SettingsContent({ user }: { user: { username: string; name: string; email: string } }) {
  const { toast } = useToast();
  const [active, setActive] = useState("profile");
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState("");
  const [theme, setTheme] = useState("aurora");
  const [notif, setNotif] = useState({ email: true, push: true, sms: false });

  function save() {
    localStorage.setItem("wasla-settings", JSON.stringify({ name, bio, theme, notif }));
    toast("تم حفظ الإعدادات");
  }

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
            <SaveButton onClick={save} />
          </Section>
        )}

        {active === "account" && (
          <Section title="الحساب والأمان">
            <Field label="البريد"><input className="input" value={user.email} disabled /></Field>
            <Field label="كلمة المرور"><input type="password" className="input" placeholder="••••••••" /></Field>
            <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
              <div><p className="text-sm font-bold">المصادقة الثنائية</p><p className="text-xs text-t3">إضافة طبقة حماية إضافية (قريباً)</p></div>
              <Toggle checked={false} onChange={() => toast("2FA قيد التطوير", "info")} />
            </div>
          </Section>
        )}

        {active === "notifications" && (
          <Section title="الإشعارات">
            {(["email", "push", "sms"] as const).map((k) => (
              <div key={k} className="mb-3 flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
                <p className="text-sm capitalize">{k === "email" ? "البريد" : k === "push" ? "التطبيق" : "SMS"}</p>
                <Toggle checked={notif[k]} onChange={() => setNotif({ ...notif, [k]: !notif[k] })} />
              </div>
            ))}
            <SaveButton onClick={save} />
          </Section>
        )}

        {active === "appearance" && (
          <Section title="المظهر">
            <div className="mb-4 flex flex-wrap gap-3">
              {["aurora", "mint", "amber", "rose", "sky"].map((t) => (
                <button key={t} onClick={() => setTheme(t)} className={cn("h-10 w-10 rounded-full border-2", theme === t ? "border-white" : "border-transparent")} style={{ background: { aurora: "#7c3aed", mint: "#0d9488", amber: "#f59e0b", rose: "#e11d48", sky: "#38bdf8" }[t] as string }} />
              ))}
            </div>
            <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
              <p className="text-sm">وضع داكن</p>
              <Toggle checked onChange={() => toast("الوضع الداكن مفعّل دائماً", "info")} />
            </div>
            <SaveButton onClick={save} />
          </Section>
        )}

        {active === "billing" && (
          <Section title="الباقة والفوترة">
            <div className="rounded-r2 border border-wasla-vl-2 bg-wasla-deep/50 p-5">
              <p className="font-bold">الخطة الحالية: مجانية</p>
              <p className="mt-1 text-sm text-t3">3 صفحات · 10 روابط · 3 QR · تحليلات 14 يوم</p>
            </div>
            <p className="mt-4 text-sm text-t3">سجل الفواتير سيظهر هنا بعد تفعيل الدفع.</p>
          </Section>
        )}

        {active === "usage" && (
          <Section title="الاستخدام">
            <UsageBar label="صفحات Bio" used={1} total={3} />
            <UsageBar label="روابط مختصرة" used={0} total={10} />
            <UsageBar label="QR Codes" used={0} total={3} />
          </Section>
        )}

        {active === "api" && (
          <Section title="مفاتيح API">
            <p className="mb-4 text-sm text-t3">مفاتيح الوصول للبرمجة تظهر هنا بعد نشاط API حقيقي.</p>
            <button className="btn-ghost px-4 py-2 text-sm" onClick={() => toast("مدخل مفاتيح API قيد التطوير", "info")}>إنشاء مفتاح</button>
          </Section>
        )}

        {active === "sessions" && (
          <Section title="الجلسات النشطة">
            <SessionRow device="هذا الجهاز" location="صنعاء" now />
            <SessionRow device="iPhone 15" location="عدن" />
            <SessionRow device="Windows" location="الرياض" />
          </Section>
        )}

        {active === "domain" && (
          <Section title="Domain مخصص">
            <Field label="المجال"><input className="input" placeholder="yourdomain.com" /></Field>
            <div className="mt-4 rounded-r2 border border-wasla-rim p-4 text-sm text-t3">
              أضف سجل <span className="font-mono text-t1">CNAME</span> يشير إلى <span className="font-mono text-t1">wasla.me</span> لتفعيل المجال.
            </div>
            <SaveButton onClick={() => toast("تم حفظ إعدادات المجال", "info")} />
          </Section>
        )}

        {active === "danger" && (
          <Section title="منطقة الخطر">
            <DangerRow label="تصدير بياناتي" desc="نزّل نسخة من بياناتك بصيغة JSON" action="تصدير" onClick={() => toast("صادر البيانات قيد التطوير", "info")} />
            <DangerRow label="حذف الحساب نهائياً" desc="لا يمكن التراجع عن هذه العملية" action="حذف" danger onClick={() => toast("منع في الوضع التجريبي", "error")} />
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
function SaveButton({ onClick }: { onClick: () => void }) {
  return <button className="btn-primary px-6 py-2.5" onClick={onClick}>حفظ</button>;
}
function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return <button onClick={onChange} className={cn("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-wasla-violet-2" : "bg-white/10")}><span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all", checked ? "right-0.5" : "right-[22px]")} /></button>;
}
function UsageBar({ label, used, total }: { label: string; used: number; total: number }) {
  return (
    <div><div className="mb-1 flex justify-between text-sm"><span>{label}</span><span className="font-mono text-t3">{used}/{total}</span></div><div className="h-2 overflow-hidden rounded-full bg-white/5"><div className="h-full bg-wasla-grad-primary" style={{ width: `${(used / total) * 100}%` }} /></div></div>
  );
}
function SessionRow({ device, location, now }: { device: string; location: string; now?: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
      <div><p className="text-sm font-bold">{device}{now && " (هذا الجهاز)"}</p><p className="text-xs text-t3">{location}</p></div>
      {!now && <button className="text-xs text-rose">إنهاء</button>}
    </div>
  );
}
function DangerRow({ label, desc, action, danger, onClick }: { label: string; desc: string; action: string; danger?: boolean; onClick: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-r2 border border-wasla-rim p-4">
      <div><p className={cn("text-sm font-bold", danger && "text-rose")}>{label}</p><p className="text-xs text-t3">{desc}</p></div>
      <button onClick={onClick} className={cn("rounded-r2 px-4 py-2 text-xs", danger ? "bg-wasla-rose/15 text-wasla-rose" : "btn-ghost")}>{action}</button>
    </div>
  );
}
