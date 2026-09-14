"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";

export default function VCardBuilder({ initialName, initialEmail }: { initialName: string; initialEmail: string }) {
  const { toast } = useToast();
  const [name, setName] = useState(initialName);
  const [org, setOrg] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [website, setWebsite] = useState("");

  function build() {
    const lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${name}`,
      org && `ORG:${org}`,
      role && `TITLE:${role}`,
      phone && `TEL;TYPE=CELL:${phone}`,
      email && `EMAIL:${email}`,
      website && `URL:${website}`,
      "END:VCARD",
    ].filter(Boolean);
    return lines.join("\n");
  }

  function download() {
    const blob = new Blob([build()], { type: "text/vcard" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${name || "contact"}.vcf`;
    a.click();
    toast("تم تحميل بطاقة الاتصال ✅");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="card p-6">
        <div className="grid gap-4">
          <Field label="الاسم الكامل"><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="الوظيفة"><input className="input" value={role} onChange={(e) => setRole(e.target.value)} /></Field>
            <Field label="الشركة"><input className="input" value={org} onChange={(e) => setOrg(e.target.value)} /></Field>
          </div>
          <Field label="الهاتف"><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="9677..." /></Field>
          <Field label="البريد"><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
          <Field label="الموقع"><input className="input" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." /></Field>
        </div>
        <button className="btn-primary mt-6 w-full py-2.5" onClick={download}>تحميل .vcf</button>
      </div>
      <div className="card p-6">
        <p className="mb-3 text-sm font-bold">معاينة vCard</p>
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-r2 bg-wasla-deep/50 p-4 font-mono text-xs text-t2">{build()}</pre>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="label">{label}</label>{children}</div>;
}
