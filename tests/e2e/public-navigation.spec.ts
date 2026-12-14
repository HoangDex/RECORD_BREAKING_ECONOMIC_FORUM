import { expect, test } from "@playwright/test";

test("menu mobile phủ lên hero và giữ nguyên vị trí nội dung", async ({ page, baseURL }) => {
  await page.route(/^https?:\/\//, (route) => {
    const url = new URL(route.request().url());
    return url.origin !== baseURL || (url.pathname === "/_next/image" && /^https?:/.test(url.searchParams.get("url") ?? ""))
      ? route.abort()
      : route.continue();
  });

  await page.setViewportSize({ width: 390, height: 480 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const header = page.getByRole("banner");
  const heading = page.getByRole("main").getByRole("heading", { level: 1 }).first();
  await expect(heading).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const initialHeading = await heading.boundingBox();
  const initialHeader = await header.boundingBox();
  const menu = header.locator("#public-mobile-menu");

  await header.getByRole("button", { name: "Mở menu" }).click();
  await expect(menu.getByRole("link", { name: "Giới thiệu" })).toBeVisible();
  await expect(menu).toHaveCSS("position", "absolute");
  const menuBounds = await menu.boundingBox();
  expect(Math.abs(menuBounds!.y - initialHeader!.y - initialHeader!.height)).toBeLessThanOrEqual(1);
  expect(menuBounds!.y + menuBounds!.height).toBeLessThanOrEqual(480);
  expect(await heading.boundingBox()).toEqual(initialHeading);
  expect(await header.boundingBox()).toEqual(initialHeader);

  await header.getByRole("button", { name: "Đóng menu" }).click();
  await expect(menu).toBeHidden();
  await expect(header.getByRole("link", { name: "Tìm kiếm bài viết", includeHidden: true })).toHaveCount(0);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(header.getByRole("navigation").getByRole("link", { name: "Giới thiệu" })).toBeVisible();
  await expect(header.getByRole("link", { name: "Tìm kiếm bài viết", includeHidden: true })).toHaveCount(0);
});
