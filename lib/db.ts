import { PrismaClient } from "@prisma/client";
const globalDb = globalThis as typeof globalThis & { growDb?: PrismaClient };
export const db = globalDb.growDb ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalDb.growDb = db;
