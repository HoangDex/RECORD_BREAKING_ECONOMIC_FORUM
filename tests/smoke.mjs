import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const deployedUrl = process.env.SMOKE_BASE_URL;
const port = 3210;
const origin = new URL(deployedUrl || `http://127.0.0.1:${port}`);
assert.ok(["https:", "http:"].includes(origin.protocol) && !origin.username && !origin.password);

const app = deployedUrl
  ? null
  : spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        String(port),
      ],
      { windowsHide: true, stdio: ["ignore", "inherit", "inherit"] }
    );

function request(path, options = {}) {
  return fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
    ...options,
  });
}

async function waitForServer() {
  for (let attempt = 0; attempt < 30; attempt++) {
    const response = await request("/api/health").catch(() => null);
    if (response) return response;
    if (app?.exitCode != null) throw new Error("Không khởi động được Next.js.");
    await delay(1_000);
  }
  throw new Error("Không truy cập được /api/health trong thời gian chờ.");
}

try {
  const health = await waitForServer();
  assert.equal(health.status, 200, "/api/health");
  assert.equal((await health.json()).database.connected, true);
  assert.equal(health.headers.get("cache-control"), "no-store");
  const publicPages = [
    "/",
    "/about",
    "/forum",
    "/forum/2026",
    "/awards",
    "/projects",
    "/news",
    "/contact",
    "/login",
  ];
  await Promise.all(
    publicPages.map(async (path) => {
      const response = await request(path);
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get("x-content-type-options"), "nosniff", path);
      assert.match(await response.text(), /<html\b/i, path);
    })
  );
  for (const path of ["/api/admin/pages", "/api/catalog"]) {
    assert.equal((await request(path)).status, 401, path);
  }
  for (const path of ["/admin/settings", "/admin/accounts", "/admin/inbox"]) {
    const response = await request(path);
    assert.equal(response.status, 307, path);
    assert.equal(new URL(response.headers.get("location"), origin).pathname, "/login");
  }
  const settings = await request("/api/site-settings");
  assert.equal(settings.status, 200);
  assert.match((await settings.json()).data.appearance.primaryColor, /^#[0-9a-f]{6}$/i);
  if (app) assert.equal((await request("/api/forum/posts", { method: "POST" })).status, 405);
  console.log(
    "Smoke test đạt: PostgreSQL, các trang công khai, cấu hình nhận diện và chặn khách truy cập CMS."
  );
} finally {
  app?.kill();
}
