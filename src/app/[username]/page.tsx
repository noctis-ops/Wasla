import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { LogoMark } from "@/components/Logo";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return { title: "الصفحة غير موجودة" };
  return {
    title: `${user.name} · وصلة`,
    description: user.bio ?? `صفحة ${user.name} على وصلة`,
    robots: { index: true, follow: true },
  };
}

export default async function PublicBioPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) notFound();

  const page = await prisma.bioPage.findFirst({ where: { userId: user.id, isActive: true } });
  const blocks = (page?.blocks ?? []) as {
    id: string;
    type: string;
    label: string;
    value: string;
    href?: string;
  }[];

  const themeMap: Record<string, string> = {
    aurora: "#7c3aed",
    mint: "#0d9488",
    amber: "#f59e0b",
    rose: "#e11d48",
    sky: "#38bdf8",
    mono: "#f0eeff",
    violet: "#8b5cf6",
    ink: "#131128",
  };
  const accent = themeMap[page?.theme ?? "aurora"] ?? "#7c3aed";

  return (
    <div className="grain relative flex min-h-screen items-center justify-center px-4 py-10">
      <div className="orb left-[-80px] top-[10%] h-[280px] w-[280px] bg-wasla-violet/20" />
      <div
        className="relative z-10 w-full max-w-[380px] rounded-[28px] border border-wasla-rim-2 bg-wasla-ink p-5"
        style={{ boxShadow: `0 0 60px ${accent}22` }}
      >
        <div className="flex flex-col items-center gap-3 rounded-r3 bg-wasla-card p-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-black text-white" style={{ background: accent }}>
            {user.name.charAt(0)}
          </div>
          <h1 className="text-xl font-black">{user.name}</h1>
          <p className="text-center text-sm leading-relaxed text-t2">{user.bio ?? "مرحباً بكم في صفحتي على وصلة."}</p>
          <div className="mt-2 w-full space-y-2.5">
            {blocks.map((b) => {
              const href = b.type === "heading" || b.type === "text" || b.type === "spacer"
                ? undefined
                : `/t/${user.username}/${b.id}`;
              return (
                <a
                  key={b.id}
                  href={href || undefined}
                  target={href ? "_blank" : undefined}
                  rel="noreferrer"
                  className="block w-full rounded-r2 border border-wasla-rim py-3 text-center text-sm transition-all hover:-translate-y-0.5"
                  style={{ background: `${accent}14`, borderColor: `${accent}33` }}
                >
                  {renderPublicBlock(b)}
                </a>
              );
            })}
          </div>
          <a href="/" className="mt-3 flex items-center gap-1 text-[10px] text-t4 hover:text-t3">
            <LogoMark size={12} /> صُنع بوصلة
          </a>
        </div>
      </div>
    </div>
  );
}

function renderPublicBlock(b: { type: string; label: string; value: string }) {
  if (b.type === "heading") return <span className="font-bold">{b.value}</span>;
  if (b.type === "text") return <span className="text-xs">{b.value}</span>;
  return b.label || b.value;
}
