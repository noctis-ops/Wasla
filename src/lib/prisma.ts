/**
 * طبقة بيانات وصلة.
 *
 * تعمل محلياً مع ملف JSON كقاعدة بيانات (حتى يعمل المشروع فوراً بدون خدمات خارجية)،
 * مع واجهة مطابقة تقريباً لأوامر Prisma المستخدمة في الكود، بحيث يمكن استبدالها
 * بنجاح لاحقاً بـ PostgreSQL + Prisma بتغيير هذا الملف فقط.
 *
 * في الإنتاج: استبدل هذا الملف بـ:
 *   import { PrismaClient } from "@prisma/client";
 *   export const prisma = new PrismaClient();
 */
import "server-only";
import { promises as fs } from "fs";
import path from "path";

export type Plan = "FREE" | "STARTER" | "PRO" | "BUSINESS";
export type LinkType = "BIOLINK" | "SHORT" | "FILE" | "VCARD" | "EVENT" | "STATIC";
export type LinkStatus = "ACTIVE" | "INACTIVE" | "EXPIRED";
export type QRKind = "URL" | "WHATSAPP" | "VCARD" | "TEXT" | "WIFI" | "EMAIL" | "SMS" | "LOCATION" | "PHONE";
export type QRStatus = "ACTIVE" | "INACTIVE";

export type User = {
  id: string;
  username: string;
  email: string;
  name: string;
  passwordHash: string;
  bio: string | null;
  avatar: string | null;
  headline: string | null;
  role: string;
  plan: Plan;
  planExpiresAt: string | null;
  country: string | null;
  locale: string;
  preferences: Record<string, unknown> | null;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
  resetToken: string | null;
  resetTokenExpiresAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Link = {
  id: string;
  userId: string;
  bioPageId: string | null;
  shortCode: string;
  destination: string;
  type: LinkType;
  status: LinkStatus;
  title: string | null;
  tags: string[];
  clicks: number;
  uniqueClicks: number;
  password: string | null;
  expiresAt: string | null;
  targetCountry: string | null;
  utmSource: string | null;
  utmCampaign: string | null;
  createdAt: string;
  updatedAt: string;
};

export type QrCode = {
  id: string;
  userId: string;
  name: string;
  kind: QRKind;
  value: string;
  foreground: string;
  background: string;
  errorLevel: string;
  fgImage: string | null;
  status: QRStatus;
  scans: number;
  createdAt: string;
  updatedAt: string;
};

export type BioPage = {
  id: string;
  userId: string;
  title: string;
  slug: string;
  theme: string;
  isActive: boolean;
  blocks: unknown[];
  createdAt: string;
  updatedAt: string;
};

export type AnalyticsEvent = {
  id: string;
  userId: string;
  linkId: string | null;
  eventType: string;
  url: string;
  device: string | null;
  browser: string | null;
  country: string | null;
  city: string | null;
  referrer: string | null;
  createdAt: string;
};

export type ApiKey = {
  id: string;
  userId: string;
  name: string;
  keyPrefix: string;
  hashedKey: string;
  lastUsed: string | null;
  createdAt: string;
  expiresAt: string | null;
};

export type Session = {
  id: string;
  userId: string;
  token: string;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
  expiresAt: string;
};

type DB = {
  users: User[];
  links: Link[];
  qrCodes: QrCode[];
  bioPages: BioPage[];
  analyticsEvents: AnalyticsEvent[];
  sessions: Session[];
  apiKeys: ApiKey[];
};

const DB_PATH = path.join(process.cwd(), ".data", "db.json");

function empty(): DB {
  return { users: [], links: [], qrCodes: [], bioPages: [], analyticsEvents: [], sessions: [], apiKeys: [] };
}

let cache: DB | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function load(): Promise<DB> {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    cache = JSON.parse(raw) as DB;
    if (!Array.isArray(cache.users)) cache = empty();
  } catch (err) {
    // عند تلف ملف البيانات نحتفظ بنسخة احتياطية ثم نبدأ قاعدة نظيفة.
    try {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
        await fs.copyFile(DB_PATH, `${DB_PATH}.bak-${Date.now()}`);
      }
    } catch {}
    cache = empty();
  }
  return cache;
}

export function getDbPath() {
  return DB_PATH;
}

async function persist() {
  const snapshot = JSON.stringify(cache, null, 2);
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, snapshot, "utf8");
  });
  await writeQueue;
}

function now() {
  return new Date().toISOString();
}

function cuid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function compare(a: unknown, b: unknown): number {
  // بتاريخ ISO نقارن نصياً (ترتيب زمني صحيح)، وبغيره رقمياً.
  if (typeof a === "string" && typeof b === "string" && /^\d{4}-\d{2}/.test(a) && /^\d{4}-\d{2}/.test(b)) {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  const na = Number(a);
  const nb = Number(b);
  return na < nb ? -1 : na > nb ? 1 : 0;
}

function matches<T extends Record<string, unknown>>(row: T, where?: Record<string, unknown>): boolean {
  if (!where) return true;
  for (const [key, val] of Object.entries(where)) {
    if (key === "OR" && Array.isArray(val)) {
      const any = val.some((sub) => matches(row, sub as Record<string, unknown>));
      if (!any) return false;
      continue;
    }
    if (key === "AND" && Array.isArray(val)) {
      const ok = val.every((sub) => matches(row, sub as Record<string, unknown>));
      if (!ok) return false;
      continue;
    }
    if (key === "NOT" && val && typeof val === "object") {
      if (matches(row, val as Record<string, unknown>)) return false;
      continue;
    }
    const actual = row[key];
    if (val && typeof val === "object" && !Array.isArray(val)) {
      const cond = val as Record<string, unknown>;
      if ("equals" in cond && actual !== cond.equals) return false;
      if ("not" in cond && actual === cond.not) return false;
      if ("in" in cond && Array.isArray(cond.in) && !cond.in.includes(actual)) return false;
      if ("notIn" in cond && Array.isArray(cond.notIn) && cond.notIn.includes(actual)) return false;
      if ("gt" in cond && !(compare(actual, cond.gt) > 0)) return false;
      if ("gte" in cond && !(compare(actual, cond.gte) >= 0)) return false;
      if ("lt" in cond && !(compare(actual, cond.lt) < 0)) return false;
      if ("lte" in cond && !(compare(actual, cond.lte) <= 0)) return false;
      if ("contains" in cond && !String(actual).includes(String(cond.contains))) return false;
      if ("startsWith" in cond && !String(actual).startsWith(String(cond.startsWith))) return false;
      if ("endsWith" in cond && !String(actual).endsWith(String(cond.endsWith))) return false;
      if ("mode" in cond) continue; // تجاهل خيارات الحساسية داخل طبقة JSON
      return true; // عوامل أخرى غير معروفة تُعامل كمطابقة فعلية
    }
    if (actual === undefined) return false;
    if (actual !== val) return false;
  }
  return true;
}

function orderRows<T extends { [k: string]: unknown }>(rows: T[], orderBy?: Record<string, string | { sort?: string }>): T[] {
  if (!orderBy) return rows;
  return [...rows].sort((a, b) => {
    for (const [key, spec] of Object.entries(orderBy)) {
      const dir = typeof spec === "string" ? spec : spec.sort ?? "asc";
      const av = a[key] ?? "";
      const bv = b[key] ?? "";
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      if (cmp !== 0) return dir === "desc" ? -cmp : cmp;
    }
    return 0;
  });
}

type FindManyArgs = {
  where?: Record<string, unknown>;
  orderBy?: Record<string, string | { sort?: string }>;
  take?: number;
};

export const prisma = {
  user: {
    async findUnique(args: { where: Record<string, unknown> }) {
      const db = await load();
      return db.users.find((u) => Object.entries(args.where).every(([k, v]) => u[k as keyof User] === v)) ?? null;
    },
    async findFirst(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.users, args.orderBy).find((u) => matches(u as unknown as Record<string, unknown>, args.where)) ?? null;
    },
    async findMany(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.users, args.orderBy)
        .filter((u) => matches(u as unknown as Record<string, unknown>, args.where))
        .slice(0, args.take);
    },
    async count(args: FindManyArgs = {}) {
      const db = await load();
      return db.users.filter((u) => matches(u as unknown as Record<string, unknown>, args.where)).length;
    },
    async create(args: { data: Partial<User> }) {
      const db = await load();
      const id = args.data.id ?? cuid();
      const createdAt = args.data.createdAt ?? now();
      const row = {
        id,
        username: args.data.username ?? "",
        email: args.data.email ?? "",
        name: args.data.name ?? "",
        passwordHash: args.data.passwordHash ?? "",
        bio: args.data.bio ?? null,
        avatar: args.data.avatar ?? null,
        headline: args.data.headline ?? null,
        role: args.data.role ?? "user",
        plan: (args.data.plan as Plan) ?? "FREE",
        planExpiresAt: args.data.planExpiresAt ?? null,
        country: args.data.country ?? null,
        locale: args.data.locale ?? "ar",
        preferences: args.data.preferences ?? null,
        twoFactorEnabled: args.data.twoFactorEnabled ?? false,
        twoFactorSecret: args.data.twoFactorSecret ?? null,
        resetToken: args.data.resetToken ?? null,
        resetTokenExpiresAt: args.data.resetTokenExpiresAt ?? null,
        createdAt,
        updatedAt: createdAt,
      } as User;
      db.users.push(row);
      await persist();
      return row;
    },
    async update(args: { where: Record<string, unknown>; data: Partial<User> }) {
      const db = await load();
      const row = db.users.find((u) => Object.entries(args.where).every(([k, v]) => u[k as keyof User] === v));
      if (!row) throw new Error("User not found");
      Object.assign(row, args.data, { updatedAt: now() });
      await persist();
      return row;
    },
    async deleteMany(args: { where: Record<string, unknown> }) {
      const db = await load();
      const before = db.users.length;
      db.users = db.users.filter((u) => !matches(u as unknown as Record<string, unknown>, args.where));
      if (before !== db.users.length) await persist();
      return { count: before - db.users.length };
    },
  },
  link: {
    async findUnique(args: { where: Record<string, unknown> }) {
      const db = await load();
      return db.links.find((l) => Object.entries(args.where).every(([k, v]) => (l as Record<string, unknown>)[k] === v)) ?? null;
    },
    async findMany(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.links, args.orderBy)
        .filter((l) => matches(l as unknown as Record<string, unknown>, args.where))
        .slice(0, args.take);
    },
    async count(args: FindManyArgs = {}) {
      const db = await load();
      return db.links.filter((l) => matches(l as unknown as Record<string, unknown>, args.where)).length;
    },
    async create(args: { data: Partial<Link> }) {
      const db = await load();
      const createdAt = args.data.createdAt ?? now();
      const row = {
        id: args.data.id ?? cuid(),
        userId: args.data.userId ?? "",
        bioPageId: args.data.bioPageId ?? null,
        shortCode: args.data.shortCode ?? "",
        destination: args.data.destination ?? "",
        type: (args.data.type as LinkType) ?? "SHORT",
        status: (args.data.status as LinkStatus) ?? "ACTIVE",
        title: args.data.title ?? null,
        tags: args.data.tags ?? [],
        clicks: args.data.clicks ?? 0,
        uniqueClicks: args.data.uniqueClicks ?? 0,
        password: args.data.password ?? null,
        expiresAt: args.data.expiresAt ?? null,
        targetCountry: args.data.targetCountry ?? null,
        utmSource: args.data.utmSource ?? null,
        utmCampaign: args.data.utmCampaign ?? null,
        createdAt,
        updatedAt: createdAt,
      } as Link;
      db.links.push(row);
      await persist();
      return row;
    },
    async update(args: { where: Record<string, unknown>; data: Record<string, unknown> }) {
      const db = await load();
      const row = db.links.find((l) => Object.entries(args.where).every(([k, v]) => (l as Record<string, unknown>)[k] === v));
      if (!row) throw new Error("Link not found");
      for (const [k, v] of Object.entries(args.data)) {
        if (v && typeof v === "object" && "increment" in (v as Record<string, unknown>)) {
          (row as Record<string, unknown>)[k] = ((row as Record<string, unknown>)[k] as number) + ((v as Record<string, number>).increment ?? 0);
        } else {
          (row as Record<string, unknown>)[k] = v;
        }
      }
      row.updatedAt = now();
      await persist();
      return row;
    },
    async updateMany(args: { where: Record<string, unknown>; data: Record<string, unknown> }) {
      const db = await load();
      let count = 0;
      for (const l of db.links) {
        if (matches(l as unknown as Record<string, unknown>, args.where)) {
          Object.assign(l, args.data, { updatedAt: now() });
          count++;
        }
      }
      if (count) await persist();
      return { count: count || 0 };
    },
    async deleteMany(args: { where: Record<string, unknown> }) {
      const db = await load();
      const before = db.links.length;
      db.links = db.links.filter((l) => !matches(l as unknown as Record<string, unknown>, args.where));
      const count = before - db.links.length;
      if (count) await persist();
      return { count };
    },
  },
  qrCode: {
    async findUnique(args: { where: Record<string, unknown> }) {
      const db = await load();
      return db.qrCodes.find((q) => Object.entries(args.where).every(([k, v]) => (q as Record<string, unknown>)[k] === v)) ?? null;
    },
    async findMany(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.qrCodes, args.orderBy)
        .filter((q) => matches(q as unknown as Record<string, unknown>, args.where))
        .slice(0, args.take);
    },
    async count(args: FindManyArgs = {}) {
      const db = await load();
      return db.qrCodes.filter((q) => matches(q as unknown as Record<string, unknown>, args.where)).length;
    },
    async update(args: { where: Record<string, unknown>; data: Record<string, unknown> }) {
      const db = await load();
      const row = db.qrCodes.find((q) => Object.entries(args.where).every(([k, v]) => (q as Record<string, unknown>)[k] === v));
      if (!row) throw new Error("QrCode not found");
      for (const [k, v] of Object.entries(args.data)) {
        if (v && typeof v === "object" && "increment" in (v as Record<string, unknown>)) {
          (row as Record<string, unknown>)[k] = ((row as Record<string, unknown>)[k] as number) + ((v as Record<string, number>).increment ?? 0);
        } else {
          (row as Record<string, unknown>)[k] = v;
        }
      }
      row.updatedAt = now();
      await persist();
      return row;
    },
    async create(args: { data: Partial<QrCode> }) {
      const db = await load();
      const createdAt = args.data.createdAt ?? now();
      const row = {
        id: args.data.id ?? cuid(),
        userId: args.data.userId ?? "",
        name: args.data.name ?? "QR Code",
        kind: (args.data.kind as QRKind) ?? "URL",
        value: args.data.value ?? "",
        foreground: args.data.foreground ?? "#7c3aed",
        background: args.data.background ?? "#04030b",
        errorLevel: args.data.errorLevel ?? "M",
        fgImage: args.data.fgImage ?? null,
        status: (args.data.status as QRStatus) ?? "ACTIVE",
        scans: args.data.scans ?? 0,
        createdAt,
        updatedAt: createdAt,
      } as QrCode;
      db.qrCodes.push(row);
      await persist();
      return row;
    },
    async deleteMany(args: { where: Record<string, unknown> }) {
      const db = await load();
      const before = db.qrCodes.length;
      db.qrCodes = db.qrCodes.filter((q) => !matches(q as unknown as Record<string, unknown>, args.where));
      const count = before - db.qrCodes.length;
      if (count) await persist();
      return { count };
    },
  },
  bioPage: {
    async count(args: FindManyArgs = {}) {
      const db = await load();
      return db.bioPages.filter((b) => matches(b as unknown as Record<string, unknown>, args.where)).length;
    },
    async findMany(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.bioPages, args.orderBy)
        .filter((b) => matches(b as unknown as Record<string, unknown>, args.where))
        .slice(0, args.take);
    },
    async findFirst(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.bioPages, args.orderBy).find((b) => matches(b as unknown as Record<string, unknown>, args.where)) ?? null;
    },
    async deleteMany(args: { where: Record<string, unknown> }) {
      const db = await load();
      const before = db.bioPages.length;
      db.bioPages = db.bioPages.filter((b) => !matches(b as unknown as Record<string, unknown>, args.where));
      if (before !== db.bioPages.length) await persist();
      return { count: before - db.bioPages.length };
    },
    async upsert(args: {
      where: Record<string, unknown>;
      update: Partial<BioPage>;
      create: Partial<BioPage>;
    }) {
      const db = await load();
      const cfg = args.where as { userId?: string; slug?: string; userId_slug?: { userId: string; slug: string } };
      const matching = cfg.userId_slug
        ? db.bioPages.find((b) => b.userId === cfg.userId_slug?.userId && b.slug === cfg.userId_slug?.slug)
        : db.bioPages.find((b) => b.userId === cfg.userId && b.slug === cfg.slug);
      if (matching) {
        Object.assign(matching, args.update, { updatedAt: now() });
        await persist();
        return matching;
      }
      const createdAt = args.create.createdAt ?? now();
      const row = {
        id: args.create.id ?? cuid(),
        userId: args.create.userId ?? cfg.userId_slug?.userId ?? cfg.userId ?? "",
        title: args.create.title ?? "صفحتي",
        slug: args.create.slug ?? cfg.userId_slug?.slug ?? cfg.slug ?? `page-${cuid()}`,
        theme: args.create.theme ?? "aurora",
        isActive: args.create.isActive ?? true,
        blocks: args.create.blocks ?? [],
        createdAt,
        updatedAt: createdAt,
      } as BioPage;
      db.bioPages.push(row);
      await persist();
      return row;
    },
  },
  analyticsEvent: {
    async create(args: { data: Partial<AnalyticsEvent> }) {
      const db = await load();
      const row = {
        id: args.data.id ?? cuid(),
        userId: args.data.userId ?? "",
        linkId: args.data.linkId ?? null,
        eventType: args.data.eventType ?? "click",
        url: args.data.url ?? "",
        device: args.data.device ?? null,
        browser: args.data.browser ?? null,
        country: args.data.country ?? null,
        city: args.data.city ?? null,
        referrer: args.data.referrer ?? null,
        createdAt: args.data.createdAt ?? now(),
      } as AnalyticsEvent;
      db.analyticsEvents.push(row);
      await persist();
      return row;
    },
    async count(args: FindManyArgs = {}) {
      const db = await load();
      return db.analyticsEvents.filter((e) => matches(e as unknown as Record<string, unknown>, args.where)).length;
    },
    async deleteMany(args: { where: Record<string, unknown> }) {
      const db = await load();
      const before = db.analyticsEvents.length;
      db.analyticsEvents = db.analyticsEvents.filter((e) => !matches(e as unknown as Record<string, unknown>, args.where));
      if (before !== db.analyticsEvents.length) await persist();
      return { count: before - db.analyticsEvents.length };
    },
    async findMany(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.analyticsEvents, args.orderBy)
        .filter((e) => matches(e as unknown as Record<string, unknown>, args.where))
        .slice(0, args.take);
    },
    async groupBy(args: { by: string[]; where?: Record<string, unknown>; _count: Record<string, unknown>; orderBy?: Record<string, { [k: string]: string }>; take?: number }) {
      const db = await load();
      const grouped = new Map<string, Record<string, unknown>[]>();
      for (const row of db.analyticsEvents) {
        if (!matches(row as unknown as Record<string, unknown>, args.where)) continue;
        const key = args.by.map((k) => String((row as Record<string, unknown>)[k])).join("|");
        const arr = grouped.get(key) ?? [];
        arr.push(row as unknown as Record<string, unknown>);
        grouped.set(key, arr);
      }
      const result = [...grouped.entries()].map(([key, rows]) => {
        const obj: Record<string, unknown> = { _count: { _all: rows.length } };
        args.by.forEach((k, i) => { obj[k] = key.split("|")[i]; });
        return obj;
      });
      // sort by count desc for the first orderBy._count key
      const first = Object.keys(args.orderBy ?? {})[0];
      if (first && first.startsWith("_count")) {
        result.sort((a, b) => ((b._count as Record<string, number>)._all ?? 0) - ((a._count as Record<string, number>)._all ?? 0));
      }
      return result.slice(0, args.take);
    },
  },
  session: {
    async findMany(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.sessions, args.orderBy)
        .filter((s) => matches(s as unknown as Record<string, unknown>, args.where))
        .slice(0, args.take);
    },
    async findUnique(args: { where: Record<string, unknown> }) {
      const db = await load();
      return db.sessions.find((s) => Object.entries(args.where).every(([k, v]) => (s as Record<string, unknown>)[k] === v)) ?? null;
    },
    async deleteMany(args: { where: Record<string, unknown> }) {
      const db = await load();
      const before = db.sessions.length;
      db.sessions = db.sessions.filter((s) => !matches(s as unknown as Record<string, unknown>, args.where));
      if (before !== db.sessions.length) await persist();
      return { count: before - db.sessions.length };
    },
    async create(args: { data: Partial<Session> }) {
      const db = await load();
      const row = {
        id: args.data.id ?? cuid(),
        userId: args.data.userId ?? "",
        token: args.data.token ?? "",
        ip: args.data.ip ?? null,
        userAgent: args.data.userAgent ?? null,
        createdAt: args.data.createdAt ?? now(),
        expiresAt: args.data.expiresAt ?? now(),
      } as Session;
      db.sessions.push(row);
      await persist();
      return row;
    },
  },
  apiKey: {
    async findMany(args: FindManyArgs) {
      const db = await load();
      return orderRows(db.apiKeys, args.orderBy).filter((k) => matches(k as unknown as Record<string, unknown>, args.where));
    },
    async create(args: { data: Partial<ApiKey> }) {
      const db = await load();
      const createdAt = args.data.createdAt ?? now();
      const row = {
        id: args.data.id ?? cuid(),
        userId: args.data.userId ?? "",
        name: args.data.name ?? "API Key",
        keyPrefix: args.data.keyPrefix ?? "",
        hashedKey: args.data.hashedKey ?? "",
        lastUsed: args.data.lastUsed ?? null,
        createdAt,
        expiresAt: args.data.expiresAt ?? null,
      } as ApiKey;
      db.apiKeys.push(row);
      await persist();
      return row;
    },
    async update(args: { where: Record<string, unknown>; data: Partial<ApiKey> }) {
      const db = await load();
      const row = db.apiKeys.find((k) => Object.entries(args.where).every(([k2, v]) => (k as unknown as Record<string, unknown>)[k2] === v));
      if (!row) throw new Error("ApiKey not found");
      Object.assign(row, args.data);
      await persist();
      return row;
    },
    async deleteMany(args: { where: Record<string, unknown> }) {
      const db = await load();
      const before = db.apiKeys.length;
      db.apiKeys = db.apiKeys.filter((k) => !matches(k as unknown as Record<string, unknown>, args.where));
      if (before !== db.apiKeys.length) await persist();
      return { count: before - db.apiKeys.length };
    },
  },
  async $transaction(ops: Array<Promise<unknown>>) {
    return Promise.all(ops);
  },
};
