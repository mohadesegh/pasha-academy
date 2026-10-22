import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// The Frankfurt database (connected with the FRA_ prefix) is the live one while it is present; otherwise
// DATABASE_URL, or the Neon integration's POSTGRES_PRISMA_URL when DATABASE_URL is absent.
const datasourceUrl = process.env.FRA_POSTGRES_PRISMA_URL || process.env.DATABASE_URL || process.env.POSTGRES_PRISMA_URL;

export const db = globalForPrisma.prisma ?? new PrismaClient({ datasourceUrl });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
