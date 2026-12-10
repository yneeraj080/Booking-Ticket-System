import { prisma } from '../../src/lib/prisma.js';

/**
 * Empties every application table (keeps Prisma's migration history) and resets
 * auto-increment IDs, so each test starts from a clean, predictable database.
 */
export async function resetDatabase() {
  const tables = await prisma.$queryRaw`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;

  if (tables.length === 0) return;

  const tableList = tables.map(({ tablename }) => `"public"."${tablename}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${tableList} RESTART IDENTITY CASCADE`);
}

export { prisma };
