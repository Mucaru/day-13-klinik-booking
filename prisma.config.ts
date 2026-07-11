import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  // Migration & CLI tools butuh direct connection (non-pooled),
  // karena connection pooler (pgbouncer) bisa bikin migration gagal.
  datasource: {
    url: env("DIRECT_URL"),
  },
});