import fs from "fs";
import path from "path";

/**
 * نسخة احتياطية لقاعدة SQLite + مجلد الملفات المرفوعة.
 * مثال: npm run backup  ->  .backups/wasla-2026-09-02T1234.db
 */
const root = process.cwd();
const dataDir = path.join(root, ".data");
const outDir = path.join(root, ".backups");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");

fs.mkdirSync(outDir, { recursive: true });

const dbFiles = ["wasla.db", "wasla.db-wal", "wasla.db-shm"].filter((f) => fs.existsSync(path.join(dataDir, f)));
if (dbFiles.length === 0) {
  console.log("لا توجد قاعدة بيانات محلية للنسخ.");
  process.exit(0);
}

for (const f of dbFiles) {
  const src = path.join(dataDir, f);
  const dest = path.join(outDir, f.replace("wasla", `wasla-${stamp}`));
  fs.copyFileSync(src, dest);
  console.log(`نسخة: ${dest}`);
}

// نسخ الملفات المرفوعة إن وُجدت
const uploads = path.join(dataDir, "uploads");
if (fs.existsSync(uploads)) {
  const dest = path.join(outDir, `uploads-${stamp}`);
  fs.cpSync(uploads, dest, { recursive: true });
  console.log(`ملفات مرفوعة: ${dest}`);
}

console.log("اكتمل النسخ الاحتياطي.");
