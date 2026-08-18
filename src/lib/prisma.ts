import { PrismaClient } from '../generated/prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

// Prisma Next.js instantiation with Driver Adapter for SQLite
const globalForPrisma = global as unknown as { prisma2: PrismaClient };

let prisma: PrismaClient;

if (process.env.NODE_ENV === 'production') {
  const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
  prisma = new PrismaClient({ adapter });
} else {
  if (!globalForPrisma.prisma2) {
    const adapter = new PrismaBetterSqlite3({ url: 'file:./dev.db' });
    globalForPrisma.prisma2 = new PrismaClient({ adapter });
  }
  prisma = globalForPrisma.prisma2;
}

export default prisma;
