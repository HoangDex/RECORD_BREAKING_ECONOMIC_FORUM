import { loadEnvFile } from "node:process";
import { Client } from "pg";
import { getPostgresConnectionOptions, getPostgresSchema } from "../lib/postgres-connection.mjs";

const cmsTables = [
  "award_categories",
  "awards",
  "categories",
  "cms_sessions",
  "contact_submissions",
  "forum_sessions",
  "guests",
  "news",
  "news_advertisement_placements",
  "news_advertisements",
  "news_contents",
  "organizations",
  "pages",
  "project_categories",
  "projects",
  "site_settings",
  "users",
];

function readUrl(value, name) {
  try {
    const url = new URL(value);
    if (["postgresql:", "postgres:"].includes(url.protocol) && url.hostname) return url;
  } catch {
    // Keep credentials out of error output.
  }
  throw new Error(`Đặt ${name} thành chuỗi kết nối PostgreSQL hợp lệ.`);
}

function supabaseProject(url) {
  if (url.hostname.endsWith(".pooler.supabase.com")) {
    return decodeURIComponent(url.username).split(".").at(-1);
  }
  return url.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/i)?.[1];
}

async function check() {
  try {
    loadEnvFile(".env");
  } catch (error) {
    if (error?.code !== "ENOENT") throw new Error("Không đọc được cấu hình từ .env.");
  }

  const migration = process.argv.includes("--migration");
  const runtime = readUrl(process.env.DATABASE_URL, "DATABASE_URL");
  const direct = process.env.DIRECT_URL ? readUrl(process.env.DIRECT_URL, "DIRECT_URL") : undefined;
  const runtimeProject = supabaseProject(runtime);
  const directProject = direct && supabaseProject(direct);
  if (runtimeProject && directProject && runtimeProject !== directProject) {
    throw new Error("DATABASE_URL và DIRECT_URL đang trỏ đến hai dự án Supabase khác nhau.");
  }

  const schema = getPostgresSchema(runtime.href);
  if (direct && getPostgresSchema(direct.href) !== schema) {
    throw new Error("DATABASE_URL và DIRECT_URL phải dùng cùng schema PostgreSQL.");
  }
  const target = migration && direct ? direct : runtime;
  if (migration && supabaseProject(target) && target.port === "6543") {
    throw new Error(
      "Đặt DIRECT_URL thành Direct connection hoặc Session pooler cổng 5432 trước khi chạy migration."
    );
  }

  const schemaSource = runtime.searchParams.get("schema") ? "DATABASE_URL" : "mặc định";
  const deployment = process.env.VERCEL_ENV ? ` trên Vercel ${process.env.VERCEL_ENV}` : "";
  console.log(`Kiểm tra schema PostgreSQL ${JSON.stringify(schema)} (${schemaSource})${deployment}.`);

  const client = new Client({
    ...getPostgresConnectionOptions(target.href),
    connectionTimeoutMillis: 5_000,
    query_timeout: 5_000,
  });
  let missing = [];
  try {
    await client.connect();
    if (migration) {
      await client.query("SELECT 1");
    } else {
      const { rows } = await client.query(
        "SELECT name FROM unnest($1::text[]) AS tables(name) WHERE to_regclass(quote_ident($2::text) || '.' || quote_ident(name)) IS NULL",
        [cmsTables, schema]
      );
      missing = rows.map(({ name }) => name);
    }
  } catch (error) {
    const code = /^[A-Z0-9_]+$/.test(error?.code ?? "") ? ` (${error.code})` : "";
    throw new Error(
      `Không kết nối được PostgreSQL${code}. Kiểm tra URL, mật khẩu, SSL và quyền truy cập mạng.`
    );
  } finally {
    await client.end();
  }
  if (missing.length) {
    throw new Error(
      `Schema ${JSON.stringify(schema)} thiếu bảng CMS: ${missing.join(", ")}. ` +
      "Đối chiếu DATABASE_URL với schema chứa dữ liệu CMS trước khi chạy migration."
    );
  }
  console.log(
    migration ? "Kết nối dành cho migration hoạt động." : "PostgreSQL hoạt động và có đủ bảng CMS."
  );
}

check().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
