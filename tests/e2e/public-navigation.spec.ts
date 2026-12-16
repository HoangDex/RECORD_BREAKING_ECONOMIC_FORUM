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
  await expect(menu.getByRole("link", { name: "Trang chủ" })).toHaveAttribute("aria-current", "page");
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
  const navigation = header.getByRole("navigation");
  const homeLink = navigation.getByRole("link", { name: "Trang chủ" });
  const aboutLink = navigation.getByRole("link", { name: "Giới thiệu" });
  await expect(homeLink).toHaveAttribute("aria-current", "page");
  await expect(aboutLink).toBeVisible();
  expect(await homeLink.evaluate((link) => getComputedStyle(link).backgroundColor)).not.toBe(
    await aboutLink.evaluate((link) => getComputedStyle(link).backgroundColor)
  );

  const projectsHeading = page.getByRole("heading", { name: "Dự Án Kinh Tế Di Sản Tiêu Biểu" });
  const newsHeading = page.getByRole("heading", { name: "Tin Tức & Phân Tích Chuyên Sâu" });
  const projectsFontSize = await projectsHeading.evaluate((title) => getComputedStyle(title).fontSize);
  await expect(newsHeading).toHaveCSS("font-size", projectsFontSize);

  await aboutLink.click();
  await expect(aboutLink).toHaveAttribute("aria-current", "page");
  await expect(homeLink).not.toHaveAttribute("aria-current", "page");
  await expect(header.getByRole("link", { name: "Tìm kiếm bài viết", includeHidden: true })).toHaveCount(0);
});


test("đường dẫn mã và slug mẫu cũ chuyển về slug đang lưu của bài viết", async ({ page }) => {
  await page.goto("/news/news_lat_2");
  await expect(page.getByRole("heading", { name: /Họp Báo Khởi Động Chuỗi Tọa Đàm/ })).toBeVisible();
  const savedPath = new URL(page.url()).pathname;
  expect(savedPath).toMatch(/^\/news\/[^/]+$/);
  expect(savedPath).not.toBe("/news/news_lat_2");
  await page.goto("/news/hop-bao-khoi-dong-toa-dam-thu-cong");
  await expect(page).toHaveURL(savedPath);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(new URL(canonical!, page.url()).pathname).toBe(savedPath);
});

test("các bước xét giải thẳng hàng trên màn hình rộng", async ({ page }) => {
  await page.goto("/awards", { waitUntil: "domcontentloaded" });
  const steps = page.locator("#quy-trinh ol > li > button");
  await expect(steps).toHaveCount(7);

  for (const width of [1440, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);

    const positions = await steps.evaluateAll((buttons) =>
      buttons.map((button) => {
        const [number, card] = Array.from(button.children);
        const [labels, arrow] = Array.from(card.children);
        const [title, date] = Array.from(labels.children);
        return {
          x: number.getBoundingClientRect().x,
          rows: [number, title, date, arrow].map((element) => element.getBoundingClientRect().top),
        };
      })
    );

    for (const [row, top] of positions[0].rows.entries()) {
      expect(positions.every((position) => Math.abs(position.rows[row] - top) <= 1)).toBe(true);
    }
    const gap = positions[1].x - positions[0].x;
    expect(gap).toBeGreaterThan(0);
    expect(
      positions.every((position, index) => Math.abs(position.x - positions[0].x - index * gap) <= 1)
    ).toBe(true);
  }

  await page.setViewportSize({ width: 390, height: 780 });
  const first = await steps.first().boundingBox();
  const second = await steps.nth(1).boundingBox();
  expect(second!.y).toBeGreaterThan(first!.y + first!.height);
  await steps.first().click();
  await expect(steps.first()).toHaveAttribute("aria-expanded", "true");
});
