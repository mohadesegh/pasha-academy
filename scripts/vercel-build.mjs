import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

function run(module, args, env = process.env) {
  const result = spawnSync(process.execPath, [require.resolve(module), ...args], { stdio: "inherit", env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// Region move: the Frankfurt database is connected with the FRA_ prefix and, while present, is the live
// database (src/lib/db.ts makes the same choice at runtime). Otherwise the Neon integration's
// POSTGRES_PRISMA_URL is accepted when DATABASE_URL is absent.
const previousDirectUrl = process.env.DATABASE_URL_UNPOOLED;
const movedDirectUrl = process.env.FRA_DATABASE_URL_UNPOOLED;
process.env.DATABASE_URL = process.env.FRA_POSTGRES_PRISMA_URL || process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL || "";
for (const key of ["DATABASE_URL", "AUTH_SECRET", "CRON_SECRET"]) {
  if (!process.env[key]) throw new Error(`Set ${key} in Vercel Settings > Environment Variables. See DEPLOYMENT.fa.md.`);
}
if (!process.env.BLOB_READ_WRITE_TOKEN && !process.env.BLOB_STORE_ID) {
  throw new Error("Connect a private Vercel Blob store to this project (BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID). See DEPLOYMENT.fa.md.");
}
if (process.env.AUTH_SECRET.length < 32 || process.env.AUTH_SECRET.startsWith("change-me")) {
  throw new Error("AUTH_SECRET must be a new random secret of at least 32 characters.");
}
if (process.env.CRON_SECRET.length < 32) throw new Error("CRON_SECRET must contain at least 32 random characters.");
if (!process.env.NEXT_PUBLIC_SITE_URL) {
  process.env.NEXT_PUBLIC_SITE_URL = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL}`;
}
run("prisma/build/index.js", ["generate"]);
// Preview deployments must use a separate database, never the production database.
// Migrations use a direct connection. Session advisory locks leak through Neon's pooler and
// then block every later build, so the lock is skipped; Vercel builds run one at a time.
run("prisma/build/index.js", ["migrate", "deploy"], {
  ...process.env, DATABASE_URL: movedDirectUrl || previousDirectUrl || process.env.DATABASE_URL,
  PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK: "1",
});
// First production build after the move: bring every row over from the previous database (read-only there).
if (process.env.VERCEL_ENV === "production" && movedDirectUrl && previousDirectUrl) {
  run("./copy-db.mjs", ["--skip-if-not-empty"], { ...process.env, OLD_DATABASE_URL: previousDirectUrl, NEW_DATABASE_URL: movedDirectUrl });
}
if (process.env.VERCEL_ENV === "production") run("tsx/cli", ["prisma/bootstrap.ts"]);
run("next/dist/bin/next", ["build"]);
