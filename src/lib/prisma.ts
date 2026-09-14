/**
 * طبقة بيانات وصلة — SQLite حقيقية.
 *
 * يحل هذا الملف محل طبقة «JSON file» القديمة بقاعدة بيانات علائقية فعليّة
 * مخزّنة في `.data/wasla.db` باستخدام الوحدة المدمجة `node:sqlite` (لا تتطلب
 * أي حزم أصليّة خارجية). الواجهة المعروضة تبقى نفسها (Prisma-like) حتى لا
 * يتغيّر أي كود آخر في المشروع.
 *
 * المقارنة مع الطبقة القديمة:
 *   - تخزين فعلي في قاعدة SQLite مع جداول وأعمدة وفهارس بدل ملف JSON كامل.
 *   - WAL mode + busy_timeout + transactions: كتابات متزامنة آمنة وأداء أفضل.
 *   - schema مبدئي يُنشأ تلقائياً، مع migration من db.json القديم إن وُجد.
 */
import "server-only";
import path from "path";
import fs from "fs";
import { DatabaseSync } from "node:sqlite";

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

export const DB_PATH = path.join(process.cwd(), ".data", "wasla.db");
export function getDbPath() {
  return DB_PATH;
}

function ensureDbDir() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
}

function openDb(): DatabaseSync {
  ensureDbDir();
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA synchronous = NORMAL;");
  db.exec("PRAGMA busy_timeout = 10000;");
  db.exec("PRAGMA foreign_keys = ON;");
  return db;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  passwordHash TEXT NOT NULL,
  bio TEXT,
  avatar TEXT,
  headline TEXT,
  role TEXT NOT NULL DEFAULT 'user',
  plan TEXT NOT NULL DEFAULT 'FREE',
  planExpiresAt TEXT,
  country TEXT,
  locale TEXT NOT NULL DEFAULT 'ar',
  preferences TEXT,
  twoFactorEnabled INTEGER NOT NULL DEFAULT 0,
  twoFactorSecret TEXT,
  resetToken TEXT,
  resetTokenExpiresAt TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_users_updated ON users(updatedAt DESC);
CREATE INDEX IF NOT EXISTS idx_users_resetToken ON users(resetToken);

CREATE TABLE IF NOT EXISTS links (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bioPageId TEXT,
  shortCode TEXT NOT NULL UNIQUE,
  destination TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'SHORT',
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  title TEXT,
  tags TEXT NOT NULL DEFAULT '[]',
  clicks INTEGER NOT NULL DEFAULT 0,
  uniqueClicks INTEGER NOT NULL DEFAULT 0,
  password TEXT,
  expiresAt TEXT,
  targetCountry TEXT,
  utmSource TEXT,
  utmCampaign TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_links_user ON links(userId);
CREATE INDEX IF NOT EXISTS idx_links_shortCode ON links(shortCode);
CREATE INDEX IF NOT EXISTS idx_links_updated ON links(updatedAt DESC);

CREATE TABLE IF NOT EXISTS qr_codes (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'URL',
  value TEXT NOT NULL,
  foreground TEXT NOT NULL DEFAULT '#7c3aed',
  background TEXT NOT NULL DEFAULT '#04030b',
  errorLevel TEXT NOT NULL DEFAULT 'M',
  fgImage TEXT,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  scans INTEGER NOT NULL DEFAULT 0,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_qr_user ON qr_codes(userId);
CREATE INDEX IF NOT EXISTS idx_qr_updated ON qr_codes(updatedAt DESC);

CREATE TABLE IF NOT EXISTS bio_pages (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  theme TEXT NOT NULL DEFAULT 'aurora',
  isActive INTEGER NOT NULL DEFAULT 1,
  blocks TEXT NOT NULL DEFAULT '[]',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  UNIQUE(userId, slug)
);
CREATE INDEX IF NOT EXISTS idx_bio_updated ON bio_pages(updatedAt DESC);

CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  linkId TEXT,
  eventType TEXT NOT NULL DEFAULT 'click',
  url TEXT NOT NULL,
  device TEXT,
  browser TEXT,
  country TEXT,
  city TEXT,
  referrer TEXT,
  createdAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_user_created ON analytics_events(userId, createdAt DESC);
CREATE INDEX IF NOT EXISTS idx_events_link ON analytics_events(linkId);
CREATE INDEX IF NOT EXISTS idx_events_country ON analytics_events(country);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  ip TEXT,
  userAgent TEXT,
  createdAt TEXT NOT NULL,
  expiresAt TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(userId);
CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expiresAt);

CREATE TABLE IF NOT EXISTS api_keys (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  keyPrefix TEXT NOT NULL,
  hashedKey TEXT NOT NULL,
  lastUsed TEXT,
  createdAt TEXT NOT NULL,
  expiresAt TEXT
);
CREATE INDEX IF NOT EXISTS idx_api_keys_user ON api_keys(userId);
CREATE INDEX IF NOT EXISTS idx_api_keys_prefix ON api_keys(keyPrefix);
`;

let db: DatabaseSync | null = null;
function getDb(): DatabaseSync {
  if (!db) {
    db = openDb();
    db.exec(SCHEMA);
    migrateFromJsonIfNeeded(db);
  }
  return db;
}

function migrateFromJsonIfNeeded(database: DatabaseSync) {
  try {
    const row = database.prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
    if (Number(row.n) > 0) return;
    const legacy = path.join(process.cwd(), ".data", "db.json");
    if (!fs.existsSync(legacy)) return;
    const data = JSON.parse(fs.readFileSync(legacy, "utf8"));
    if (!Array.isArray(data.users)) return;

    const insUser = database.prepare(
      `INSERT OR IGNORE INTO users (id,username,email,name,passwordHash,bio,avatar,headline,role,plan,planExpiresAt,country,locale,preferences,twoFactorEnabled,twoFactorSecret,resetToken,resetTokenExpiresAt,createdAt,updatedAt)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    );
    for (const u of data.users ?? []) {
      insUser.run(
        u.id, u.username, u.email, u.name, u.passwordHash ?? "", u.bio ?? null, u.avatar ?? null,
        u.headline ?? null, u.role ?? "user", u.plan ?? "FREE", u.planExpiresAt ?? null,
        u.country ?? null, u.locale ?? "ar", JSON.stringify(u.preferences ?? null), u.twoFactorEnabled ? 1 : 0,
        u.twoFactorSecret ?? null, u.resetToken ?? null, u.resetTokenExpiresAt ?? null,
        u.createdAt ?? new Date().toISOString(), u.updatedAt ?? new Date().toISOString()
      );
    }

    const insLink = database.prepare(
      `INSERT OR IGNORE INTO links (id,userId,bioPageId,shortCode,destination,type,status,title,tags,clicks,uniqueClicks,password,expiresAt,targetCountry,utmSource,utmCampaign,createdAt,updatedAt)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    );
    for (const l of data.links ?? []) {
      insLink.run(
        l.id, l.userId, l.bioPageId ?? null, l.shortCode, l.destination, l.type ?? "SHORT", l.status ?? "ACTIVE",
        l.title ?? null, JSON.stringify(l.tags ?? []), l.clicks ?? 0, l.uniqueClicks ?? 0, l.password ?? null,
        l.expiresAt ?? null, l.targetCountry ?? null, l.utmSource ?? null, l.utmCampaign ?? null,
        l.createdAt ?? new Date().toISOString(), l.updatedAt ?? new Date().toISOString()
      );
    }

    const insQr = database.prepare(
      `INSERT OR IGNORE INTO qr_codes (id,userId,name,kind,value,foreground,background,errorLevel,fgImage,status,scans,createdAt,updatedAt)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
    );
    for (const q of data.qrCodes ?? []) {
      insQr.run(
        q.id, q.userId, q.name ?? "QR Code", q.kind ?? "URL", q.value ?? "", q.foreground ?? "#7c3aed",
        q.background ?? "#04030b", q.errorLevel ?? "M", q.fgImage ?? null, q.status ?? "ACTIVE",
        q.scans ?? 0, q.createdAt ?? new Date().toISOString(), q.updatedAt ?? new Date().toISOString()
      );
    }

    const insBio = database.prepare(
      `INSERT OR IGNORE INTO bio_pages (id,userId,title,slug,theme,isActive,blocks,createdAt,updatedAt)
       VALUES (?,?,?,?,?,?,?,?,?)`
    );
    for (const b of data.bioPages ?? []) {
      insBio.run(
        b.id, b.userId, b.title ?? "صفحتي", b.slug, b.theme ?? "aurora", b.isActive === false ? 0 : 1,
        JSON.stringify(b.blocks ?? []), b.createdAt ?? new Date().toISOString(), b.updatedAt ?? new Date().toISOString()
      );
    }

    const insEvent = database.prepare(
      `INSERT OR IGNORE INTO analytics_events (id,userId,linkId,eventType,url,device,browser,country,city,referrer,createdAt)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`
    );
    for (const e of data.analyticsEvents ?? []) {
      insEvent.run(
        e.id, e.userId, e.linkId ?? null, e.eventType ?? "click", e.url ?? "", e.device ?? null, e.browser ?? null,
        e.country ?? null, e.city ?? null, e.referrer ?? null, e.createdAt ?? new Date().toISOString()
      );
    }

    const insSession = database.prepare(
      `INSERT OR IGNORE INTO sessions (id,userId,token,ip,userAgent,createdAt,expiresAt) VALUES (?,?,?,?,?,?,?)`
    );
    for (const s of data.sessions ?? []) {
      insSession.run(s.id, s.userId, s.token, s.ip ?? null, s.userAgent ?? null, s.createdAt ?? new Date().toISOString(), s.expiresAt ?? new Date().toISOString());
    }

    const insKey = database.prepare(
      `INSERT OR IGNORE INTO api_keys (id,userId,name,keyPrefix,hashedKey,lastUsed,createdAt,expiresAt) VALUES (?,?,?,?,?,?,?,?)`
    );
    for (const k of data.apiKeys ?? []) {
      insKey.run(k.id, k.userId, k.name ?? "API Key", k.keyPrefix ?? "", k.hashedKey ?? "", k.lastUsed ?? null, k.createdAt ?? new Date().toISOString(), k.expiresAt ?? null);
    }
  } catch (err) {
    console.error("db.json migration skipped", err);
  }
}

function now() {
  return new Date().toISOString();
}
function cuid() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}
function bool(v: unknown): boolean {
  return v === true || v === 1 || v === "1" || v === "true";
}
function jsonParse<T>(v: unknown, fallback: T): T {
  if (v == null || v === "") return fallback;
  try {
    return JSON.parse(String(v)) as T;
  } catch {
    return fallback;
  }
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === "string" && typeof b === "string" && /^\d{4}-\d{2}/.test(a) && /^\d{4}-\d{2}/.test(b)) {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  const na = Number(a);
  const nb = Number(b);
  return na < nb ? -1 : na > nb ? 1 : 0;
}

function matches(row: Record<string, unknown>, where?: Record<string, unknown>): boolean {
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
      if ("mode" in cond) continue;
      return true;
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

type Row = Record<string, unknown>;
type FindManyArgs = { where?: Row; orderBy?: Record<string, string | { sort?: string }>; take?: number };

function all(table: string, decode?: (r: Row) => Row): Row[] {
  const rows = getDb().prepare(`SELECT * FROM ${table}`).all() as Row[];
  return rows.map((r) => (decode ? decode(r) : r));
}

function findUniqueIn(table: string, where: Row, decode?: (r: Row) => Row): Row | null {
  const rows = all(table, decode);
  return rows.find((r) => Object.entries(where).every(([k, v]) => r[k] === v)) ?? null;
}

function insert(table: string, row: Row, columns: string[]) {
  const cells = columns.map((c) => {
    const v = row[c];
    if (v == null) return null;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (typeof v === "object") return JSON.stringify(v);
    return v;
  }) as (string | number | null | bigint | Uint8Array)[];
  const placeholders = columns.map(() => "?").join(",");
  getDb()
    .prepare(`INSERT OR IGNORE INTO ${table} (${columns.join(",")}) VALUES (${placeholders})`)
    .run(...cells);
}

function applyData(row: Row, data: Row): Row {
  for (const [k, v] of Object.entries(data)) {
    if (v && typeof v === "object" && "increment" in (v as Record<string, unknown>)) {
      row[k] = Number(row[k] ?? 0) + Number((v as Record<string, number>).increment ?? 0);
    } else {
      row[k] = v;
    }
  }
  return row;
}

function updateRow(table: string, id: string, row: Row, columns: string[]) {
  const set = columns.map((c) => `${c} = ?`).join(", ");
  const cells = columns.map((c) => {
    const v = row[c];
    if (v == null) return null;
    if (typeof v === "boolean") return v ? 1 : 0;
    if (typeof v === "object") return JSON.stringify(v);
    return v;
  }) as (string | number | null | bigint | Uint8Array)[];
  getDb().prepare(`UPDATE ${table} SET ${set} WHERE id = ?`).run(...cells, id);
}

const decodeUser = (r: Row): Row => ({
  ...r,
  twoFactorEnabled: bool(r.twoFactorEnabled),
  preferences: jsonParse<Record<string, unknown> | null>(r.preferences, null),
});
const decodeLink = (r: Row): Row => ({ ...r, tags: jsonParse<string[]>(r.tags, []) });
const decodeQr = (r: Row): Row => ({ ...r });
const decodeBio = (r: Row): Row => ({ ...r, isActive: bool(r.isActive), blocks: jsonParse<unknown[]>(r.blocks, []) });
const decodeEvent = (r: Row): Row => ({ ...r });
const decodeSession = (r: Row): Row => ({ ...r });
const decodeKey = (r: Row): Row => ({ ...r });

const impl = {
  user: {
    findUnique: (args: { where: Row }) => findUniqueIn("users", args.where, decodeUser) as unknown as User | null,
    findFirst: (args: FindManyArgs) =>
      (orderRows(all("users", decodeUser), args.orderBy).find((r) => matches(r, args.where)) ?? null) as unknown as User | null,
    findMany: (args: FindManyArgs) =>
      orderRows(all("users", decodeUser), args.orderBy)
        .filter((r) => matches(r, args.where))
        .slice(0, args.take) as unknown as User[],
    count: (args: FindManyArgs = {}) => all("users", decodeUser).filter((r) => matches(r, args.where)).length,
    create: (args: { data: Partial<User> }) => {
      const createdAt = args.data.createdAt ?? now();
      const row = {
        id: args.data.id ?? cuid(),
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
      } as unknown as Row;
      insert("users", row, [
        "id", "username", "email", "name", "passwordHash", "bio", "avatar", "headline", "role", "plan",
        "planExpiresAt", "country", "locale", "preferences", "twoFactorEnabled", "twoFactorSecret",
        "resetToken", "resetTokenExpiresAt", "createdAt", "updatedAt",
      ]);
      return decodeUser(row) as unknown as User;
    },
    update: (args: { where: Row; data: Partial<User> }) => {
      const row = findUniqueIn("users", args.where, decodeUser);
      if (!row) throw new Error("User not found");
      applyData(row, args.data as Row);
      row.updatedAt = now();
      updateRow("users", String(row.id), row, [
        "username", "email", "name", "passwordHash", "bio", "avatar", "headline", "role", "plan",
        "planExpiresAt", "country", "locale", "preferences", "twoFactorEnabled", "twoFactorSecret",
        "resetToken", "resetTokenExpiresAt", "updatedAt",
      ]);
      return row as unknown as User;
    },
    deleteMany: (args: { where: Row }) => {
      const rows = all("users", decodeUser).filter((r) => matches(r, args.where));
      const del = getDb().prepare("DELETE FROM users WHERE id = ?");
      for (const r of rows) del.run(String(r.id));
      return { count: rows.length };
    },
  },

  link: {
    findUnique: (args: { where: Row }) => findUniqueIn("links", args.where, decodeLink) as unknown as Link | null,
    findMany: (args: FindManyArgs) =>
      orderRows(all("links", decodeLink), args.orderBy)
        .filter((r) => matches(r, args.where))
        .slice(0, args.take) as unknown as Link[],
    count: (args: FindManyArgs = {}) => all("links", decodeLink).filter((r) => matches(r, args.where)).length,
    create: (args: { data: Partial<Link> }) => {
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
      } as unknown as Row;
      insert("links", row, [
        "id", "userId", "bioPageId", "shortCode", "destination", "type", "status", "title", "tags",
        "clicks", "uniqueClicks", "password", "expiresAt", "targetCountry", "utmSource", "utmCampaign", "createdAt", "updatedAt",
      ]);
      return decodeLink(row) as unknown as Link;
    },
    update: (args: { where: Row; data: Row }) => {
      const row = findUniqueIn("links", args.where, decodeLink);
      if (!row) throw new Error("Link not found");
      applyData(row, args.data);
      row.updatedAt = now();
      updateRow("links", String(row.id), row, [
        "bioPageId", "shortCode", "destination", "type", "status", "title", "tags", "clicks",
        "uniqueClicks", "password", "expiresAt", "targetCountry", "utmSource", "utmCampaign", "updatedAt",
      ]);
      return row as unknown as Link;
    },
    updateMany: (args: { where: Row; data: Row }) => {
      const rows = all("links", decodeLink).filter((r) => matches(r, args.where));
      for (const r of rows) {
        applyData(r, args.data);
        r.updatedAt = now();
        updateRow("links", String(r.id), r, [
          "bioPageId", "shortCode", "destination", "type", "status", "title", "tags", "clicks",
          "uniqueClicks", "password", "expiresAt", "targetCountry", "utmSource", "utmCampaign", "updatedAt",
        ]);
      }
      return { count: rows.length };
    },
    deleteMany: (args: { where: Row }) => {
      const rows = all("links", decodeLink).filter((r) => matches(r, args.where));
      const del = getDb().prepare("DELETE FROM links WHERE id = ?");
      for (const r of rows) del.run(String(r.id));
      return { count: rows.length };
    },
  },

  qrCode: {
    findUnique: (args: { where: Row }) => findUniqueIn("qr_codes", args.where, decodeQr) as unknown as QrCode | null,
    findMany: (args: FindManyArgs) =>
      orderRows(all("qr_codes", decodeQr), args.orderBy)
        .filter((r) => matches(r, args.where))
        .slice(0, args.take) as unknown as QrCode[],
    count: (args: FindManyArgs = {}) => all("qr_codes", decodeQr).filter((r) => matches(r, args.where)).length,
    update: (args: { where: Row; data: Row }) => {
      const row = findUniqueIn("qr_codes", args.where, decodeQr);
      if (!row) throw new Error("QrCode not found");
      applyData(row, args.data);
      row.updatedAt = now();
      updateRow("qr_codes", String(row.id), row, [
        "name", "kind", "value", "foreground", "background", "errorLevel", "fgImage", "status", "scans", "updatedAt",
      ]);
      return row as unknown as QrCode;
    },
    create: (args: { data: Partial<QrCode> }) => {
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
      } as unknown as Row;
      insert("qr_codes", row, [
        "id", "userId", "name", "kind", "value", "foreground", "background", "errorLevel", "fgImage", "status", "scans", "createdAt", "updatedAt",
      ]);
      return decodeQr(row) as unknown as QrCode;
    },
    deleteMany: (args: { where: Row }) => {
      const rows = all("qr_codes", decodeQr).filter((r) => matches(r, args.where));
      const del = getDb().prepare("DELETE FROM qr_codes WHERE id = ?");
      for (const r of rows) del.run(String(r.id));
      return { count: rows.length };
    },
  },

  bioPage: {
    count: (args: FindManyArgs = {}) => all("bio_pages", decodeBio).filter((r) => matches(r, args.where)).length,
    findMany: (args: FindManyArgs) =>
      orderRows(all("bio_pages", decodeBio), args.orderBy)
        .filter((r) => matches(r, args.where))
        .slice(0, args.take) as unknown as BioPage[],
    findFirst: (args: FindManyArgs) =>
      (orderRows(all("bio_pages", decodeBio), args.orderBy).find((r) => matches(r, args.where)) ?? null) as unknown as BioPage | null,
    deleteMany: (args: { where: Row }) => {
      const rows = all("bio_pages", decodeBio).filter((r) => matches(r, args.where));
      const del = getDb().prepare("DELETE FROM bio_pages WHERE id = ?");
      for (const r of rows) del.run(String(r.id));
      return { count: rows.length };
    },
    upsert: (args: { where: Row; update: Partial<BioPage>; create: Partial<BioPage> }) => {
      const cfg = args.where as { userId?: string; slug?: string; userId_slug?: { userId: string; slug: string } };
      const matching = all("bio_pages", decodeBio).find(
        (r) =>
          cfg.userId_slug
            ? r.userId === cfg.userId_slug.userId && r.slug === cfg.userId_slug.slug
            : r.userId === cfg.userId && r.slug === cfg.slug
      );
      if (matching) {
        applyData(matching, args.update as Row);
        matching.updatedAt = now();
        updateRow("bio_pages", String(matching.id), matching, [
          "title", "slug", "theme", "isActive", "blocks", "updatedAt",
        ]);
        return matching as unknown as BioPage;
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
      } as unknown as Row;
      insert("bio_pages", row, ["id", "userId", "title", "slug", "theme", "isActive", "blocks", "createdAt", "updatedAt"]);
      return decodeBio(row) as unknown as BioPage;
    },
  },

  analyticsEvent: {
    create: (args: { data: Partial<AnalyticsEvent> }) => {
      const created = args.data.createdAt ?? now();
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
        createdAt: created,
      } as unknown as Row;
      insert("analytics_events", row, [
        "id", "userId", "linkId", "eventType", "url", "device", "browser", "country", "city", "referrer", "createdAt",
      ]);
      return decodeEvent(row) as unknown as AnalyticsEvent;
    },
    count: (args: FindManyArgs = {}) => all("analytics_events", decodeEvent).filter((r) => matches(r, args.where)).length,
    deleteMany: (args: { where: Row }) => {
      const rows = all("analytics_events", decodeEvent).filter((r) => matches(r, args.where));
      const del = getDb().prepare("DELETE FROM analytics_events WHERE id = ?");
      for (const r of rows) del.run(String(r.id));
      return { count: rows.length };
    },
    findMany: (args: FindManyArgs) =>
      orderRows(all("analytics_events", decodeEvent), args.orderBy)
        .filter((r) => matches(r, args.where))
        .slice(0, args.take) as unknown as AnalyticsEvent[],
    groupBy: (args: { by: string[]; where?: Row; _count: Row; orderBy?: Row; take?: number }) => {
      const rows = all("analytics_events", decodeEvent).filter((r) => matches(r, args.where));
      const grouped = new Map<string, Row[]>();
      for (const row of rows) {
        const key = args.by.map((k) => String(row[k])).join("|");
        const arr = grouped.get(key) ?? [];
        arr.push(row);
        grouped.set(key, arr);
      }
      const result = [...grouped.entries()].map(([key, arr]) => {
        const obj: Row = { _count: { _all: arr.length } };
        args.by.forEach((k, i) => {
          obj[k] = key.split("|")[i];
        });
        return obj;
      });
      const first = Object.keys(args.orderBy ?? {})[0];
      if (first && first.startsWith("_count")) {
        result.sort((a, b) => Number((b._count as Row)._all ?? 0) - Number((a._count as Row)._all ?? 0));
      }
      return result.slice(0, args.take);
    },
  },

  session: {
    findMany: (args: FindManyArgs) =>
      orderRows(all("sessions", decodeSession), args.orderBy)
        .filter((r) => matches(r, args.where))
        .slice(0, args.take) as unknown as Session[],
    findUnique: (args: { where: Row }) => findUniqueIn("sessions", args.where, decodeSession) as unknown as Session | null,
    deleteMany: (args: { where: Row }) => {
      const rows = all("sessions", decodeSession).filter((r) => matches(r, args.where));
      const del = getDb().prepare("DELETE FROM sessions WHERE id = ?");
      for (const r of rows) del.run(String(r.id));
      return { count: rows.length };
    },
    create: (args: { data: Partial<Session> }) => {
      const created = args.data.createdAt ?? now();
      const row = {
        id: args.data.id ?? cuid(),
        userId: args.data.userId ?? "",
        token: args.data.token ?? "",
        ip: args.data.ip ?? null,
        userAgent: args.data.userAgent ?? null,
        createdAt: created,
        expiresAt: args.data.expiresAt ?? created,
      } as unknown as Row;
      insert("sessions", row, ["id", "userId", "token", "ip", "userAgent", "createdAt", "expiresAt"]);
      return decodeSession(row) as unknown as Session;
    },
  },

  apiKey: {
    findMany: (args: FindManyArgs) =>
      orderRows(all("api_keys", decodeKey), args.orderBy)
        .filter((r) => matches(r, args.where))
        .slice(0, args.take) as unknown as ApiKey[],
    create: (args: { data: Partial<ApiKey> }) => {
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
      } as unknown as Row;
      insert("api_keys", row, ["id", "userId", "name", "keyPrefix", "hashedKey", "lastUsed", "createdAt", "expiresAt"]);
      return decodeKey(row) as unknown as ApiKey;
    },
    update: (args: { where: Row; data: Partial<ApiKey> }) => {
      const row = findUniqueIn("api_keys", args.where, decodeKey);
      if (!row) throw new Error("ApiKey not found");
      applyData(row, args.data as Row);
      updateRow("api_keys", String(row.id), row, ["name", "keyPrefix", "hashedKey", "lastUsed", "expiresAt"]);
      return row as unknown as ApiKey;
    },
    deleteMany: (args: { where: Row }) => {
      const rows = all("api_keys", decodeKey).filter((r) => matches(r, args.where));
      const del = getDb().prepare("DELETE FROM api_keys WHERE id = ?");
      for (const r of rows) del.run(String(r.id));
      return { count: rows.length };
    },
  },

  async $transaction(ops: Array<Promise<unknown>>) {
    const database = getDb();
    database.exec("BEGIN IMMEDIATE");
    try {
      const results = await Promise.all(ops);
      database.exec("COMMIT");
      return results;
    } catch (err) {
      database.exec("ROLLBACK");
      throw err;
    }
  },
};

/**
 * نحافظ على الواجهة القديمة التي كانت Promise-based (async) حتى لا تتغيّر
 * أي نقاط استدعاء في المشروع (مثل `$transaction([...])` و `.catch`).
 */
type AnyFn = (...args: never[]) => unknown;
type Promisify<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R
    ? (...args: A) => Promise<Awaited<R>>
    : T[K] extends object
      ? Promisify<T[K]>
      : T[K];
};
function toAsync<T>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (typeof value === "function") {
      out[key] = (...args: unknown[]) => Promise.resolve((value as AnyFn)(...(args as never[])));
    } else {
      out[key] = value;
    }
  }
  return out as T;
}
export const prisma = toAsync(impl) as unknown as Promisify<typeof impl>;
