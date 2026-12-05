import type { Prisma } from "@prisma/client";
import { checkDatabaseConnection, postgresPool, prisma } from "../lib/prisma";

function poolStatus() {
  return {
    totalConnections: postgresPool.totalCount,
    activeConnections: postgresPool.totalCount - postgresPool.idleCount,
    idleConnections: postgresPool.idleCount,
  };
}

export class PrismaService {
  readonly client = prisma;
  readonly pool = postgresPool;

  async healthCheck() {
    const start = performance.now();
    try {
      await checkDatabaseConnection();
      return { connected: true, latencyMs: Math.round(performance.now() - start), poolStatus: poolStatus() };
    } catch {
      return { connected: false, poolStatus: poolStatus(), error: "Không kết nối được PostgreSQL." };
    }
  }

  async transaction<T>(fn: (tx: Prisma.TransactionClient) => Promise<T>): Promise<T> {
    return this.client.$transaction(fn);
  }

  async disconnect(): Promise<void> {
    await this.client.$disconnect();
    await this.pool.end();
  }
}

export const prismaService = new PrismaService();
export { prisma, postgresPool };
export default prismaService;
