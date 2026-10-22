// One-off: copies every table from one PostgreSQL database to another (used to move regions).
//   OLD_DATABASE_URL = direct (unpooled) connection string of the current database
//   NEW_DATABASE_URL = direct (unpooled) connection string of the new, empty database
// The old database is only read. The new one must be empty; the script creates its tables first.
// With --skip-if-not-empty a non-empty target means the copy already happened, and the script exits quietly.
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { PrismaClient } from "@prisma/client";

const require = createRequire(import.meta.url);
const { OLD_DATABASE_URL: from, NEW_DATABASE_URL: to } = process.env;
if (!from || !to) throw new Error("Set OLD_DATABASE_URL and NEW_DATABASE_URL first.");
if (from === to) throw new Error("OLD_DATABASE_URL and NEW_DATABASE_URL are the same database.");

const migrate = spawnSync(process.execPath, [require.resolve("prisma/build/index.js"), "migrate", "deploy"], {
  stdio: "inherit",
  env: { ...process.env, DATABASE_URL: to, PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: "1" },
});
if (migrate.status !== 0) process.exit(migrate.status ?? 1);

const source = new PrismaClient({ datasourceUrl: from });
const target = new PrismaClient({ datasourceUrl: to });
// Parents before children, so foreign keys always point at rows that already exist.
const TABLES = ["user", "university", "program", "application", "document", "applicationEvent", "lead"];

try {
  let filled = null;
  for (const table of TABLES) {
    if ((await target[table].count()) > 0) filled ??= table;
  }
  if (filled && process.argv.includes("--skip-if-not-empty")) {
    console.log(`The new database already has data (table "${filled}"); nothing to copy.`);
  } else if (filled) {
    throw new Error(`The new database is not empty (table "${filled}" has rows). Nothing was copied.`);
  }
  for (const table of filled ? [] : TABLES) {
    const rows = await source[table].findMany();
    for (let i = 0; i < rows.length; i += 500) await target[table].createMany({ data: rows.slice(i, i + 500) });
    const copied = await target[table].count();
    console.log(`${table}: ${rows.length} rows read, ${copied} rows in the new database`);
    if (copied !== rows.length) throw new Error(`Row count mismatch in "${table}".`);
  }
  if (!filled) console.log("Copy finished. The old database was not changed.");
} finally {
  await source.$disconnect();
  await target.$disconnect();
}
