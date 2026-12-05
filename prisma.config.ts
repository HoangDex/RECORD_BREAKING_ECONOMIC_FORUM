import { defineConfig } from "prisma/config";

// Tự động nạp biến môi trường từ file .env vào process.env
if (typeof process.loadEnvFile === "function") {
  try {
    process.loadEnvFile(".env");
  } catch {
    // Bỏ qua nếu môi trường không có file .env
  }
}

export default defineConfig({
  schema: "src/prisma",
  migrations: {
    path: "src/prisma/migrations-postgresql",
    seed: "tsx --env-file-if-exists=.env src/prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
    shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL || undefined,
  },
});
