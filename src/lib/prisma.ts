import { Prisma, PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { getPostgresConnectionOptions, getPostgresSchema } from "./postgres-connection.mjs";

type Database = {
  client: PrismaClient;
  pool: Pool;
  retryAfter: number;
};

declare global {
  var __hefPostgres: Database | undefined;
}

const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres@127.0.0.1:5432/heritage_economy_forum";
export const databaseSchema = getPostgresSchema(connectionString);
// Raw SQL bypasses the adapter's schema mapping. Quote the configured identifier.
export const sqlSchema = Prisma.raw(`"${databaseSchema.replaceAll('"', '""')}"`);

function createDatabase(): Database {
  const limit = Number(process.env.DATABASE_CONNECTION_LIMIT);
  const pool = new Pool({
    ...getPostgresConnectionOptions(connectionString),
    max: Number.isInteger(limit) && limit > 0 ? limit : process.env.VERCEL ? 2 : 10,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 10_000,
  });
  const adapter = new PrismaPg(pool, { schema: databaseSchema });
  const client = new PrismaClient({ adapter });
  const database: Database = { client, pool, retryAfter: 0 };

  pool.on("error", () => {
    database.retryAfter = Date.now() + 5_000;
  });

  database.client = client.$extends({
    query: {
      $allModels: {
        async $allOperations({ query, args }) {
          if (database.retryAfter > Date.now()) {
            throw new Error("DATABASE_CIRCUIT_BREAKER_OPEN");
          }
          try {
            const result = await query(args);
            database.retryAfter = 0;
            return result;
          } catch (error) {
            if (typeof error === "object" && error && "code" in error
              && ["P1000", "P1001", "P1002", "P1011", "P1017", "P2024", "P2037", "ECONNREFUSED", "ETIMEDOUT"].includes(String(error.code))) {
              database.retryAfter = Date.now() + 5_000;
            }
            throw error;
          }
        },
      },
    },
  }) as unknown as PrismaClient;

  return database;
}

const database = global.__hefPostgres ?? createDatabase();
global.__hefPostgres = database;

export const prisma = database.client;
export const postgresPool = database.pool;

export async function checkDatabaseConnection(): Promise<void> {
  await postgresPool.query("SELECT 1");
  database.retryAfter = 0;
}

export { PrismaClient };
export default prisma;
