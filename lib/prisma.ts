import { PrismaClient } from "./generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Runtime aplikasi pakai pooled connection (DATABASE_URL) — efisien untuk
// serverless/Vercel karena reuse koneksi lewat pgbouncer.
// Ini beda dengan prisma.config.ts yang pakai DIRECT_URL khusus untuk migration.
const adapter = new PrismaNeon({
  connectionString: process.env.DATABASE_URL!,
});

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}