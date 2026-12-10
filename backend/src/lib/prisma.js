import { PrismaClient } from '@prisma/client';

/**
 * Shared Prisma client. One instance per process keeps the connection pool small.
 * The connection string comes from the DATABASE_URL environment variable.
 */
export const prisma = new PrismaClient();
