import { expect, test, type Locator, type Page } from "@playwright/test";
import type { MasterDataOverview } from "../../src/features/pages/types/master-data.types";

const pages = [
  { slug: "home", path: "/", section: "hero" },
  { slug: "about", path: "/about", section: "banner" },
  { slug: "forum", path: "/forum", section: "hero" },
  { slug: "awards", path: "/awards", section: "hero" },
  { slug: "projects", path: "/projects", section: "hero" },
  { slug: "news", path: "/news", section: "hero" },
  { slug: "contact", path: "/contact", section: "hero" },
];

async function openSection(page: Page, slug: string, section: string) {
  await page.goto(`/admin/pages/${slug}?section=${encodeURIComponent(section)}`, { waitUntil: "domcontentloaded" });
  await expect(page.getByLabel("Vị trí trên trang")).toHaveValue(section);
  return page.frameLocator("#cms-section-preview iframe");
}

async function saveSection(page: Page) {
  await page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(page.getByText("Đã lưu nội dung.", { exact: true })).toBeVisible();
}

test.beforeEach(async ({ page, context, baseURL }) => {
  await context.route(/^https?:\/\//, (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== baseURL || (url.pathname === "/_next/image" && /^https?:/.test(url.searchParams.get("url") ?? ""))) {
      return route.abort();
    }
    return route.continue();
  });
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.locator('input[type="email"]').fill(process.env.CMS_E2E_EMAIL!);
  await page.locator('input[type="password"]').fill(process.env.CMS_E2E_PASSWORD!);
  await page.getByRole("button", { name: /đăng nhập/i }).click();
  await expect(page).toHaveURL(/\/admin(?:\/dashboard)?$/, { timeout: 60_000 });
});

test("mọi phần nội dung của 7 trang đều có bản xem trước", async ({ page }) => {
  const response = await page.request.get("/api/admin/pages");
  expect(response.ok()).toBeTruthy();
  const { data } = await response.json() as {
    data: Array<{ id: string; slug: string; sections: Array<{ id: string; isVisible: boolean }> }>;
  };
  for (const { slug } of pages) {
    const record = data.find((item) => item.slug === slug);
    expect(record, slug).toBeDefined();
    for (const section of record!.sections.filter(({ isVisible }) => isVisible)) {
      const preview = await page.request.get(`/admin-preview/${record!.id}/${section.id}`);
      expect(preview.ok(), `${slug}/${section.id}`).toBeTruthy();
      const hasBlock = / data-cms-preview-block="(?:true)?"/.test(await preview.text());
      expect(hasBlock, `${slug}/${section.id}`).toBeTruthy();
    }
  }
});

test("ảnh và video giới thiệu đồng bộ với bản xem trước và Trang chủ", async ({ page, context }) => {
  const site = await context.newPage();
  const preview = await openSection(page, "home", "pillars");
  const mode = page.getByLabel("Hiển thị bên cạnh phần giới thiệu");
  const videoInput = page.getByLabel("Đường dẫn video giới thiệu");
  const posterInput = page.getByLabel("Ảnh chờ của video");
  const originalMode = await mode.inputValue();
  await mode.selectOption("video");
  const originalVideo = await videoInput.inputValue();
  const originalImage = await posterInput.inputValue();
  const imageUrl = "/images/brand/ref-mark.png";
  const videoUrl = "https://res.cloudinary.com/hef-cms-e2e/video/upload/intro-test.mp4";
  await context.route(videoUrl, (route) => route.fulfill({
    path: "public/videos/ninh-binh-intro.mp4",
    contentType: "video/mp4",
  }));
  await page.route("https://api.cloudinary.com/v1_1/hef-cms-e2e/video/upload", (route) => route.fulfill({
    headers: { "Access-Control-Allow-Origin": "*" },
    json: { resource_type: "video", secure_url: videoUrl },
  }));

  try {
    await posterInput.fill(imageUrl);
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: /^(Đổi video|Tải video lên)$/ }).click();
    await (await chooser).setFiles({ name: "intro-test.mp4", mimeType: "video/mp4", buffer: Buffer.from("fixture") });
    await expect(videoInput).toHaveValue(videoUrl);
    await expect(preview.locator("video")).toHaveAttribute("src", videoUrl);
    await expect(preview.locator("video")).toHaveAttribute("poster", imageUrl);
    await saveSection(page);
    await site.goto("/", { waitUntil: "domcontentloaded" });
    const introduction = site.locator("section").filter({ has: site.getByRole("heading", { name: /Không Gian Đối Thoại/ }) });
    await expect(introduction.locator("video")).toHaveAttribute("src", videoUrl);
    const openVideo = introduction.getByRole("button", { name: "Xem video toàn màn hình" });
    const player = site.getByRole("dialog", { name: "Video giới thiệu" });
    await expect(introduction.locator("video")).toHaveJSProperty("muted", true);
    await openVideo.click();
    await expect(player).toBeVisible();
    await expect(player.locator("video")).toHaveJSProperty("muted", false);
    await expect(player.locator("video")).toHaveJSProperty("controls", true);
    await expect(player.locator("video")).toHaveJSProperty("paused", false);
    await expect.poll(() => site.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
    await player.getByRole("button", { name: "Đóng video" }).click();
    await expect(player).toHaveCount(0);
    await expect(introduction.locator("video")).toHaveJSProperty("muted", true);

    await site.evaluate(() => Object.defineProperty(document, "fullscreenEnabled", { configurable: true, value: false }));
    await openVideo.click();
    await expect(player).toBeVisible();
    await expect(player.locator("video")).toHaveJSProperty("muted", false);
    await site.keyboard.press("Escape");
    await expect(player).toHaveCount(0);


    await mode.selectOption("image");
    await expect(page.getByLabel("Ảnh giới thiệu")).toHaveValue(imageUrl);
    await expect(preview.locator("video")).toHaveCount(0);
    await expect(preview.locator('img[src*="ref-mark.png"]')).toBeVisible();
    await saveSection(page);
    await site.reload({ waitUntil: "domcontentloaded" });
    await expect(introduction.locator("video")).toHaveCount(0);
    await expect(introduction.locator('img[src*="ref-mark.png"]')).toBeVisible();
  } finally {
    await mode.selectOption("video");
    await videoInput.fill(originalVideo);
    await posterInput.fill(originalImage);
    await mode.selectOption(originalMode);
    await saveSection(page);
    await site.close();
  }
});

test("Giới thiệu và các trụ cột dùng đúng nội dung CMS đã nhập", async ({ page, context }) => {
  const preview = await openSection(page, "home", "pillars");
  const actions = page.locator("section").filter({ has: page.getByRole("heading", { name: "Nút bấm", exact: true }) });
  const card = page.locator("section").filter({ has: page.getByRole("heading", { name: "Các ô nội dung", exact: true }) }).locator("details").first();
  const actionName = "Đọc giới thiệu từ CMS";
  const actionHref = "/about#tam-nhin-su-menh";
  const title = "Không gian kết nối từ CMS";
  const subtitle = "Trụ cột chiến lược từ CMS";
  const updates = [
    [page.getByLabel("Tiêu đề hiển thị"), title],
    [page.getByLabel("Dòng chữ dưới tiêu đề", { exact: true }).first(), subtitle],
    [page.getByLabel("Dòng chữ nhỏ phía trên tiêu đề"), "Giới thiệu từ CMS"],
    [page.getByLabel("Dòng chữ nhấn mạnh"), "Nền tảng từ CMS"],
    [actions.getByLabel("Chữ trên nút"), actionName],
    [actions.getByLabel("Đường dẫn khi bấm nút"), actionHref],
    [card.getByLabel("Dòng chữ nhỏ", { exact: true }), "Trụ cột nghiên cứu 01"],
    [card.getByLabel("Ghi chú"), "Ghi chú của trụ cột từ CMS"],
  ] as const;
  const originals = await Promise.all(updates.map(([field]) => field.inputValue()));
  const site = await context.newPage();
  const section = site.locator("section").filter({ has: site.getByRole("heading", { name: title, exact: true }) });

  try {
    for (const [field, value] of updates) await field.fill(value);

    await expect(preview.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(preview.getByRole("link", { name: actionName, exact: true })).toHaveAttribute("href", actionHref);
    for (const [, value] of [updates[1], updates[2], updates[3], updates[6], updates[7]]) {
      await expect(preview.getByText(value, { exact: true })).toBeAttached();
    }

    await saveSection(page);
    await site.goto("/");
    await expect(section).toBeVisible();
    await expect(section.getByRole("link", { name: actionName, exact: true })).toHaveAttribute("href", actionHref);
    for (const [, value] of [updates[1], updates[2], updates[3], updates[6], updates[7]]) {
      await expect(section.getByText(value, { exact: true })).toBeAttached();
    }

    await updates[1][0].clear();
    await updates[4][0].clear();
    await expect(preview.getByText(subtitle, { exact: true })).toHaveCount(0);
    await expect(preview.getByRole("link", { name: actionName, exact: true })).toHaveCount(0);
    await saveSection(page);
    await site.reload();
    await expect(section).toBeVisible();
    await expect(section.getByText("05 Trụ Cột Chiến Lược", { exact: true })).toHaveCount(0);
    await expect(section.getByRole("link", { name: /Tìm hiểu tôn chỉ|Đọc giới thiệu từ CMS/ })).toHaveCount(0);
  } finally {
    for (const [index, [field]] of updates.entries()) await field.fill(originals[index]);
    await saveSection(page);
    await site.close();
  }
});

test("Trang chủ và bản xem trước mở đúng phiên của Diễn đàn", async ({ page, context }) => {
  const preview = await openSection(page, "home", "event");
  const site = await context.newPage();
  await site.goto("/forum", { waitUntil: "domcontentloaded" });
  const sessions = site.locator("#cac-phien article");
  await expect(sessions.first()).toBeVisible();
  const ids = await sessions.evaluateAll((els) => els.slice(0, 4).map((el) => el.id));
  const previewRows = preview.locator("#phien-noi-bat article");
  await expect(previewRows).toHaveCount(ids.length);
  expect(await previewRows.evaluateAll((els) => els.map((el) => el.id))).toEqual(ids);
  await site.goto("/", { waitUntil: "domcontentloaded" });
  const rows = site.locator("#phien-noi-bat article");
  await expect(rows).toHaveCount(ids.length);
  expect(await rows.evaluateAll((els) => els.map((el) => el.id))).toEqual(ids);
  await rows.last().locator("h5 a").click();
  await expect(site).toHaveURL("/forum#" + ids.at(-1), { timeout: 60_000 });
  const target = sessions.nth(ids.length - 1);
  await expect(target.locator("h3 button")).toHaveAttribute("aria-expanded", "true", { timeout: 20_000 });
  await target.getByRole("link", { name: "Về chương trình trên Trang chủ" }).click();
  await expect(rows.last()).toBeInViewport({ timeout: 60_000 });
  await site.getByRole("link", { name: "Xem tất cả phiên", exact: true }).click();
  await expect(site.locator("#cac-phien h2")).toBeInViewport({ timeout: 60_000 });
  await site.close();

  await page.getByRole("link", { name: "Sắp xếp phiên và chọn phiên hiển thị" }).click();
  await expect(page.getByLabel("Vị trí trên trang")).toHaveValue("sessions");
  const ordered = page.getByRole("list", { name: "Thứ tự phiên" });
  await expect(ordered.getByText("Trang chủ", { exact: true })).toHaveCount(ids.length);
  if (ids.length > 1) {
    await ordered.getByRole("button", { name: /^Đưa xuống/ }).first().click();
    await expect(preview.locator("#cac-phien article").first()).toHaveAttribute("id", ids[1]);
  }
});

test("giữ tiêu đề phiên đã nhập và gắn phiên còn thiếu từ Danh mục", async ({ page, context }) => {
  const sectionPath = "/api/forum/sessions";
  const previous = await page.request.get(sectionPath);
  expect(previous.ok()).toBeTruthy();
  const { title: savedTitle, subtitle: savedSubtitle } = (await previous.json()).data.props;
  const title = "08 Phiên nghị sự kiểm thử";
  const subtitle = "Lịch phiên hiển thị theo CMS";
  const session = "Phiên chưa gắn kỳ kiểm thử";
  const site = await context.newPage();

  const dialog = await addRecord(page, "forum-sessions", "phiên diễn đàn");
  await field(dialog, "title").fill(session);
  await saveRecord(dialog);
  try {
    await site.goto("/forum");
    const articles = site.locator("#cac-phien article");
    await expect(articles.filter({ hasText: session })).toHaveCount(0);

    await page.goto("/admin/pages/forum?section=sessions");
    const unassigned = page.getByRole("list", { name: "Phiên chưa gắn kỳ" }).getByRole("listitem").filter({ hasText: session });
    const ordered = page.getByRole("list", { name: "Thứ tự phiên" });
    const preview = page.frameLocator("#cms-section-preview iframe").locator("#cac-phien");
    await expect(unassigned).toBeVisible();
    await expect(ordered.getByText(session, { exact: true })).toHaveCount(0);
    await page.getByLabel("Tiêu đề hiển thị", { exact: false }).fill(title);
    await page.getByLabel("Dòng chữ dưới tiêu đề").fill(subtitle);
    await expect(preview.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await saveSection(page);

    await unassigned.getByRole("button", { name: /Gắn vào kỳ/ }).click();
    await expect(unassigned).toHaveCount(0);
    await expect(ordered.getByText(session, { exact: true })).toBeVisible();
    await expect(preview.locator("article").filter({ hasText: session })).toBeVisible();
    await site.reload();
    await expect(site.locator("#cac-phien").getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(site.locator("#cac-phien").getByText(subtitle, { exact: true })).toBeVisible();
    await expect(articles.filter({ hasText: session })).toBeVisible();
  } finally {
    await patchSection(page, sectionPath, { title: savedTitle ?? "", subtitle: savedSubtitle ?? "" });
    await page.goto("/admin/data?tab=forum-sessions");
    await deleteRecord(page, session);
    await site.close();
  }
});

test("sắp xếp phiên bằng kéo thả và chọn vị trí, lưu đồng bộ hai trang", async ({ page, context }) => {
  await page.goto("/admin/pages/forum?section=sessions");
  const list = page.getByRole("list", { name: "Thứ tự phiên" });
  const rows = list.getByRole("listitem");
  const positions = list.getByRole("combobox");
  const preview = page.frameLocator("#cms-section-preview iframe").locator("#cac-phien article");
  await expect(positions.first()).toBeVisible();
  const count = await positions.count();
  expect(count).toBeGreaterThanOrEqual(4);
  await expect(preview).toHaveCount(count);
  const ids = await preview.evaluateAll((els) => els.map((el) => el.id));
  const site = await context.newPage();

  // Start dragging before scrolling to a destination outside the viewport.
  const lastTitle = (await positions.last().getAttribute("aria-label"))!;
  const handle = rows.last().locator("[draggable=true]");
  await handle.hover();
  const start = (await handle.boundingBox())!;
  await page.mouse.down();
  await page.mouse.move(start.x + 10, start.y + 4, { steps: 5 });
  await rows.first().evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  const destination = (await rows.first().boundingBox())!;
  await page.mouse.move(destination.x + 30, destination.y + 25, { steps: 12 });
  await page.mouse.up();
  await expect(positions.first()).toHaveAttribute("aria-label", lastTitle);
  await expect(preview.first()).toHaveAttribute("id", ids[count - 1]);
  await rows.nth(1).getByRole("checkbox").uncheck();
  await expect(positions).toHaveCount(count - 1);
  await positions.last().selectOption("1");
  await expect(preview.first()).toHaveAttribute("id", ids[count - 2]);
  await rows.nth(1).getByRole("checkbox").check();
  const reordered = [ids[count - 2], ids[0], ids[count - 1], ...ids.slice(1, -2)];
  await expect(preview).toHaveCount(count);
  await expect(preview.nth(2)).toHaveAttribute("id", ids[count - 1]);

  try {
    await saveSection(page);
    await page.reload();
    await expect(preview.first()).toHaveAttribute("id", reordered[0]);
    for (const [path, selector, expected] of [
      ["/forum", "#cac-phien article", reordered],
      ["/", "#phien-noi-bat article", reordered.slice(0, 4)],
    ] as const) {
      await site.goto(path, { waitUntil: "domcontentloaded" });
      const articles = site.locator(selector);
      await expect(articles).toHaveCount(expected.length);
      expect(await articles.evaluateAll((els) => els.map((el) => el.id))).toEqual(expected);
    }
  } finally {
    await positions.first().selectOption(String(count));
    await positions.nth(1).selectOption(String(count));
    await expect(preview.first()).toHaveAttribute("id", ids[0]);
    await saveSection(page);
    await site.close();
  }
});

test("xem trước tải lại được và giữ nội dung chương trình đang chỉnh", async ({ page }) => {
  await page.clock.install();
  let firstPreview = true;
  await page.route("**/admin-preview/*/event", (route) => {
    if (!firstPreview) return route.continue();
    firstPreview = false;
    return route.abort();
  });
  const preview = await openSection(page, "home", "event");
  const title = "Bản nháp chương trình khi tải lại";
  await page.getByLabel("Tiêu đề chương trình").fill(title);
  await expect.poll(() => firstPreview).toBe(false);
  await page.clock.fastForward(13_000);
  await expect(page.getByText("Bản xem trước đang tải lâu hơn bình thường…")).toBeVisible();
  await page.getByRole("button", { name: "Tải lại xem trước" }).click();
  await expect(preview.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByLabel("Tiêu đề chương trình")).toHaveValue(title);

  await expect(preview.locator("#phien-noi-bat article").first()).toBeVisible();
});

test("khung xem trước căn giữa FAQ trên máy tính, điện thoại và trong khung phóng to", async ({ page }) => {
  const preview = await openSection(page, "contact", "faq");
  const panel = page.locator("#cms-section-preview");

  async function expectCentered(frame: ReturnType<Page["frameLocator"]>, minimumWidth: number, maxWidth?: number) {
    const content = frame.locator("[data-cms-preview-block] > *").first();
    await expect(content).toBeVisible();
    await expect.poll(() => content.evaluate((section, { minimumWidth, maxWidth }) => {
      const rect = section.getBoundingClientRect();
      return {
        width: window.innerWidth >= minimumWidth && window.innerWidth <= (maxWidth ?? Infinity),
        horizontallyCentered: Math.abs((rect.left + rect.right) / 2 - window.innerWidth / 2) < 12,
        verticallyCentered: Math.abs((rect.top + rect.bottom) / 2 - window.innerHeight / 2) < 12,
      };
    }, { minimumWidth, maxWidth })).toEqual({
      width: true,
      horizontallyCentered: true,
      verticallyCentered: true,
    });
  }

  await expectCentered(preview, 1024);
  await panel.getByRole("button", { name: "Điện thoại", exact: true }).click();
  await expectCentered(preview, 370, 390);
  await panel.getByRole("button", { name: "Phóng to xem trước" }).click();
  const dialog = page.getByRole("dialog", { name: "Xem trước nội dung" });
  await expectCentered(dialog.frameLocator("iframe"), 370, 390);
});

for (const destination of [
  { name: "Tổng quan", path: "/admin/dashboard", viewport: { width: 390, height: 780 }, mobileMenu: true },
  { name: "Dự án", path: "/admin/data?tab=projects", viewport: { width: 1536, height: 1024 } },
]) {
  test(`lớp phủ loading toàn màn hình khi chuyển tới ${destination.name}`, async ({ page }) => {
    await page.setViewportSize(destination.viewport);
    await page.goto("/admin/data?tab=news");
    const target = new URL(destination.path, page.url());
    const pendingRoute = Promise.withResolvers<void>();
    await page.route((url) => url.pathname === target.pathname &&
      url.searchParams.get("tab") === target.searchParams.get("tab"), async (route) => {
      await pendingRoute.promise;
      await route.continue();
    });
    if (destination.mobileMenu) await page.getByRole("button", { name: "Mở menu quản trị" }).click();
    const click = page.getByRole("link", { name: destination.name, exact: true }).click();
    const overlay = page.locator("[data-navigation-pending]");
    try {
      const loading = overlay.getByRole("status").filter({ hasText: "Đang tải…" });
      await expect(loading.locator("[data-loading-spinner]")).toBeVisible();
      // Keep the response gated beyond the minimum display time.
      await page.waitForTimeout(350);
      await expect(loading).toBeVisible();
      await expect(overlay).toHaveCSS("position", "fixed");
      expect(await overlay.boundingBox()).toEqual({ x: 0, y: 0, ...destination.viewport });
      const spinner = await loading.boundingBox();
      expect(Math.abs(spinner!.x + spinner!.width / 2 - destination.viewport.width / 2)).toBeLessThan(2);
      expect(Math.abs(spinner!.y + spinner!.height / 2 - destination.viewport.height / 2)).toBeLessThan(2);
    } finally {
      pendingRoute.resolve();
    }
    await click;
    await expect(page).toHaveURL(destination.path);
    await expect(overlay).toHaveCount(0);
  });
}

for (const { slug, path, section } of pages) {
  test(`${slug} cập nhật bản xem trước rồi xuất hiện ở web sau khi lưu`, async ({ page, context }) => {
    const preview = await openSection(page, slug, section);
    const field = page.getByLabel("Tiêu đề hiển thị");
    const original = await field.inputValue();
    const title = `Kiểm thử đồng bộ ${slug.toUpperCase()}`;
    const publicPage = await context.newPage();
    try {
      await field.fill(title);
      await expect(preview.getByRole("heading", { name: title, exact: true })).toBeVisible();

      await publicPage.goto(path);
      await expect(publicPage.getByRole("heading", { name: title, exact: true })).toHaveCount(0);

      if (slug === "home") {
        const pendingSave = Promise.withResolvers<void>();
        await page.route("**/admin/pages/home", async (route) => {
          if (route.request().headers()["next-action"] && route.request().postData()?.includes(title)) await pendingSave.promise;
          await route.continue();
        });
        const save = page.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
        try {
          const button = page.getByRole("button", { name: "Đang lưu…", exact: true });
          await expect(button).toBeDisabled();
          await expect(button.locator("[data-loading-spinner]")).toBeVisible();
        } finally {
          pendingSave.resolve();
        }
        await save;
        await expect(page.getByText("Đã lưu nội dung.", { exact: true })).toBeVisible();
      } else {
        await saveSection(page);
      }
      await publicPage.reload();
      await expect(publicPage.getByRole("heading", { name: title, exact: true })).toBeVisible();
      if (slug === "forum") {
        await publicPage.goto("/forum/2026");
        await expect(publicPage.getByRole("heading", { name: title, exact: true })).toBeVisible();
      }
      await page.reload();
      await expect(field).toHaveValue(title);
    } finally {
      if (await field.isVisible() && (await field.inputValue()) !== original) {
        await field.fill(original);
        await saveSection(page);
      }
      await publicPage.close();
    }
  });
}

test("xóa toàn bộ nút và chỉ số đầu Trang chủ không làm dữ liệu mẫu xuất hiện lại", async ({ page, context }) => {
  const preview = await openSection(page, "home", "hero");
  const publicPage = await context.newPage();
  const sections = await page.request.get("/api/home/hero");
  expect(sections.ok()).toBeTruthy();
  const { data: { props: data } } = await sections.json();
  try {
    const removeButton = page.getByRole("button", { name: "Xóa nút", exact: true });
    const removeStat = page.getByRole("button", { name: "Xóa chỉ số", exact: true });
    await expect(removeButton.first()).toBeVisible();
    while (await removeButton.count()) await removeButton.first().click();
    while (await removeStat.count()) await removeStat.first().click();

    for (const { label } of [...data.actions, ...data.stats]) {
      await expect(preview.getByText(label, { exact: true })).toHaveCount(0);
    }
    await saveSection(page);
    await publicPage.goto("/");
    const hero = publicPage.getByRole("main").getByRole("heading", { level: 1 }).locator("../..");
    for (const { label } of [...data.actions, ...data.stats]) {
      await expect(hero.getByText(label, { exact: true })).toHaveCount(0);
    }
  } finally {
    const result = await page.request.patch("/api/home/hero", {
      data: { actions: data.actions, stats: data.stats },
    });
    expect(result.ok()).toBeTruthy();
    await publicPage.close();
  }
});

for (const [section, leader, leaderId] of [
  ["council", "Chủ Tịch Hội Đồng", "1"],
  ["executive", "Trưởng Ban Điều Hành", "2"],
] as const) {
  test(`phân vai nhân sự trên CMS và website: ${section}`, async ({ page, context }) => {
    const sectionPath = "/api/about/" + section;
    const original = (await (await page.request.get(sectionPath)).json()).data.props;
    const personnelEndpoint = "/api/catalog?include=about-personnel";
    const response = await page.request.get(personnelEndpoint);
    expect(response.ok(), await response.text()).toBeTruthy();
    const { data } = await response.json() as { data: Pick<MasterDataOverview, "speakers"> };
    expect(data).not.toHaveProperty("news");
    const speakers = data.speakers.slice(0, 3);
    expect(speakers).toHaveLength(3);

    if (section === "council") {
      await page.route(/\/api\/catalog\?include=about-personnel$/, (route) =>
        route.fulfill({ status: 503, json: { error: "Thử lại" } }), { times: 1 });
    }
    const site = await context.newPage();
    const leaderChoice = page.getByRole("combobox", { name: "Người giữ vai trò cao nhất", exact: true });
    const leaderTitle = page.getByRole("textbox", { name: "Tên vai trò cao nhất", exact: true });
    const renamedLeader = leader + " kiểm thử";
    const roleName = "Nhóm kiểm thử phân vai";
    try {
      await patchSection(page, sectionPath, { personnelRoles: { leaderId, groups: [] } });
      const preview = await openSection(page, "about", section);
      if (section === "council") {
        await expect(page.getByRole("alert").filter({ hasText: "Chưa tải được danh sách nhân sự" })).toBeVisible();
        await page.getByRole("button", { name: "Thử lại", exact: true }).click();
      }
      await expect(leaderChoice).toBeVisible();
      await expect(leaderTitle).toHaveValue(leader);
      await leaderTitle.fill(renamedLeader);
      await expect(leaderChoice).toHaveValue(leaderId);
      await expect(page.getByRole("checkbox", { name: "Tự chọn mục hiển thị" })).toHaveCount(0);
      await leaderChoice.selectOption(leaderId);
      await page.getByRole("button", { name: "Thêm vai trò", exact: true }).click();
      await page.getByRole("textbox", { name: /Tên vai trò/ }).last().fill(roleName);
      const addPerson = page.getByRole("combobox", { name: "Thêm người vào " + roleName, exact: true });
      await expect(addPerson.locator('option[value="' + leaderId + '"]')).toBeDisabled();
      for (const person of speakers.filter(({ id }) => id !== leaderId)) {
        await addPerson.selectOption(person.id);
        await expect(addPerson.getByRole("option", { name: person.name + " (Đã phân vai)", exact: true })).toBeDisabled();
      }

      const previewRole = preview.getByRole("heading", { name: roleName, exact: true }).locator("..");
      const previewLeader = preview.getByRole("heading", { name: renamedLeader, exact: true }).locator("..");
      await expect(previewRole.getByRole("button")).toHaveCount(2);
      const nextLeader = speakers.find(({ id }) => id !== leaderId)!;
      const nextLeaderOption = leaderChoice.locator('option[value="' + nextLeader.id + '"]');
      await expect(nextLeaderOption).toBeDisabled();
      await page.getByRole("button", { name: "Thêm vai trò", exact: true }).click();
      const otherRoleName = "Vai trò kiểm tra khóa";
      await page.getByRole("textbox", { name: /Tên vai trò/ }).last().fill(otherRoleName);
      const otherRoleOption = page.getByRole("combobox", { name: "Thêm người vào " + otherRoleName, exact: true })
        .locator('option[value="' + nextLeader.id + '"]');
      await expect(otherRoleOption).toBeDisabled();
      await page.getByRole("button", { name: "Bỏ " + nextLeader.name + " khỏi " + roleName, exact: true }).click();
      await expect(nextLeaderOption).toBeEnabled();
      await expect(otherRoleOption).toBeEnabled();
      await leaderChoice.selectOption(nextLeader.id);
      await expect(otherRoleOption).toBeDisabled();
      await expect(addPerson.locator('option[value="' + leaderId + '"]')).toBeEnabled();
      await expect(previewLeader.getByRole("button")).toContainText(nextLeader.name);
      await expect(previewRole.getByRole("button")).toHaveCount(1);

      await saveSection(page);
      for (const path of ["/about", "/about/" + section]) {
        await site.goto(path);
        const block = site.locator("#" + section);
        await expect(block.getByRole("heading", { name: renamedLeader, exact: true }).locator("..").getByRole("button")).toContainText(nextLeader.name);
        await expect(block.getByRole("heading", { name: roleName, exact: true }).locator("..").getByRole("button")).toHaveCount(1);
      }

      await expect(leaderTitle).toHaveValue(renamedLeader);
      await page.getByRole("button", { name: "Xóa vai trò " + roleName, exact: true }).click();
      await expect(preview.getByRole("heading", { name: roleName, exact: true })).toHaveCount(0);
      await saveSection(page);
      await site.reload();
      await expect(site.locator("#" + section).getByRole("heading", { name: roleName, exact: true })).toHaveCount(0);
    } finally {
      await patchSection(page, sectionPath, { personnelRoles: original.personnelRoles ?? null });
      await site.close();
    }
  });
}

test("cân hàng thẻ nhân sự theo chiều rộng bản xem trước và website", async ({ page, context }) => {
  const sectionPath = "/api/about/council";
  const previous = (await (await page.request.get(sectionPath)).json()).data.props;
  const catalog = (await (await page.request.get("/api/catalog?include=about-personnel")).json()).data;
  const members: string[] = [...new Set<string>(
    catalog.personnelDefaults.council.groups.flatMap((group: { memberIds: string[] }) => group.memberIds)
  )].slice(0, 7);
  expect(members).toHaveLength(7);
  const title = "Nhóm kiểm thử cân hàng";
  const site = await context.newPage();

  async function expectRows(cards: Locator, counts: number[]) {
    await expect(cards).toHaveCount(counts.reduce((sum, count) => sum + count, 0));
    await expect.poll(() => cards.evaluateAll((elements) => {
      const rows = new Map<number, number>();
      for (const element of elements) {
        const y = Math.round(element.getBoundingClientRect().top);
        rows.set(y, (rows.get(y) ?? 0) + 1);
      }
      return [...rows.values()];
    })).toEqual(counts);
  }

  try {
    for (const [count, rows] of [[4, [2, 2]], [5, [3, 2]], [7, [3, 2, 2]]] as const) {
      await patchSection(page, sectionPath, {
        personnelRoles: { leaderId: null, groups: [{ id: "test-balanced-rows", title, memberIds: members.slice(0, count) }] },
      });
      await site.setViewportSize({ width: 1440, height: 960 });
      await site.goto("/about");
      const cards = site.getByRole("heading", { name: title, exact: true }).locator("..").getByRole("listitem");
      await expectRows(cards, [...rows]);

      if (count === 5) {
        await site.setViewportSize({ width: 768, height: 900 });
        await expectRows(cards, [3, 2]);
        await site.setViewportSize({ width: 550, height: 844 });
        await expectRows(cards, [3, 2]);
        await site.setViewportSize({ width: 390, height: 844 });
        await expectRows(cards, [1, 1, 1, 1, 1]);

        const preview = await openSection(page, "about", "council");
        await expectRows(preview.getByRole("heading", { name: title, exact: true }).locator("..").getByRole("listitem"), [3, 2]);
      }
    }
  } finally {
    await patchSection(page, sectionPath, { personnelRoles: previous.personnelRoles ?? null });
    await site.close();
  }
});

test("FAQ Liên hệ cập nhật tự động trên Diễn đàn đang mở", async ({ page, context }) => {
  const forum = await context.newPage();
  await forum.goto("/forum");
  const preview = await openSection(page, "contact", "faq");
  const title = "Câu hỏi kiểm thử dùng chung";
  const answer = "Nội dung câu trả lời dùng chung";
  const added = page.locator("details").filter({ hasText: "Tiêu đề thẻ mới" });
  await page.getByRole("button", { name: "Thêm ô nội dung", exact: true }).click();
  await added.locator("summary").click();
  await added.locator("textarea").fill(answer);
  await added.getByLabel("Tiêu đề", { exact: true }).fill(title);
  await expect(preview.getByRole("heading", { name: title })).toBeVisible();
  await saveSection(page);

  await forum.bringToFront();
  const question = forum.locator("#faq").getByRole("button", { name: title });
  try {
    await expect(question).toBeVisible({ timeout: 40_000 });
    await question.click();
    await expect(forum.locator("#faq").getByText(answer, { exact: true })).toBeVisible();
    await expect(forum.getByText("Nội dung đã cập nhật", { exact: true })).toBeVisible();
  } finally {
    const saved = page.locator("details").filter({ hasText: title });
    const remove = saved.getByRole("button", { name: "Xóa ô nội dung", exact: true });
    if (!(await remove.isVisible())) await saved.locator("summary").click();
    await remove.click();
    await saveSection(page);
  }
  await expect(question).toHaveCount(0, { timeout: 40_000 });
  await forum.close();
});

test("nội dung toast cập nhật website có thể sửa trong CMS", async ({ page, context }) => {
  const site = await context.newPage();
  await site.goto("/");
  await site.waitForResponse((response) => response.url().endsWith("/api/content-revision") && response.ok(), { timeout: 35_000 });
  await page.goto("/admin/settings");
  await page.getByRole("tab", { name: "Thông báo cập nhật" }).click();
  const enabled = page.getByRole("checkbox", { name: "Hiện thông báo trên website" });
  const title = page.getByRole("textbox", { name: "Tiêu đề thông báo" });
  const message = page.getByRole("textbox", { name: "Nội dung thông báo" });
  const previous = { enabled: await enabled.isChecked(), title: await title.inputValue(), message: await message.inputValue() };

  async function save() {
    await page.getByRole("button", { name: "Lưu cấu hình", exact: true }).click();
    await expect(page.getByText("Đã lưu thay đổi", { exact: true })).toBeVisible();
  }

  try {
    await enabled.check();
    await title.fill("Thông báo kiểm thử REF");
    await message.fill("Nội dung toast chỉnh từ CMS");
    await save();
    await site.bringToFront();
    await expect(site.getByText("Thông báo kiểm thử REF", { exact: true })).toBeVisible({ timeout: 40_000 });
    await expect(site.getByText("Nội dung toast chỉnh từ CMS", { exact: true })).toBeVisible();

    await enabled.uncheck();
    await save();
    const settings = (await (await page.request.get("/api/site-settings")).json()).data;
    expect(settings.updateToast.enabled).toBe(false);
  } finally {
    await enabled.setChecked(previous.enabled);
    await title.fill(previous.title);
    await message.fill(previous.message);
    await save();
    await site.close();
  }
});

test("chọn thứ tự diễn giả và các phiên hiển thị của Trang chủ", async ({ page, context }) => {
  const site = await context.newPage();
  const speakersPath = "/api/forum/speakers";
  const eventPath = "/api/home/event";
  const oldSpeakers = (await (await page.request.get(speakersPath)).json()).data.props;
  const oldEvent = (await (await page.request.get(eventPath)).json()).data.props;

  try {
    const speakers = await openSection(page, "forum", "speakers");
    const order = page.getByRole("list", { name: "Thứ tự diễn giả" });
    await expect(order.getByRole("combobox").first()).toBeVisible();
    const secondSpeaker = order.getByRole("listitem").nth(1);
    const label = await secondSpeaker.locator("span").last().innerText();
    await secondSpeaker.getByRole("combobox").selectOption("1");
    await expect(speakers.locator("#dien-gia li").first()).toContainText(label);
    await saveSection(page);
    await site.goto("/forum");
    await expect(site.locator("#dien-gia li").first()).toContainText(label);
    const collapsed = site.locator("#cac-phien article").filter({ has: site.locator('h3 button[aria-expanded="false"]') }).first();
    await expect(collapsed.getByRole("heading", { name: /Diễn Giả Tham Luận/ })).toBeVisible();

    const event = await openSection(page, "home", "event");
    const program = page.getByRole("heading", { name: "Chương trình các phiên nghị sự", exact: true }).locator("../..");
    await program.getByRole("checkbox", { name: "Tự chọn mục hiển thị" }).check();
    const picks = program.getByRole("group", { name: "Nội dung hiển thị" }).getByRole("checkbox");
    const count = await picks.count();
    expect(count).toBeGreaterThan(0);
    for (const option of await picks.all()) await option.check();
    await expect(event.locator("#phien-noi-bat article")).toHaveCount(count);
    await saveSection(page);
    await site.goto("/");
    await expect(site.locator("#phien-noi-bat article")).toHaveCount(count);
  } finally {
    await patchSection(page, speakersPath, { speakerOrder: oldSpeakers.speakerOrder ?? [] });
    await patchSection(page, eventPath, { homeSessionIdsByYear: oldEvent.homeSessionIdsByYear ?? {} });
    await site.close();
  }
});

test("lịch trình chọn theo ngày, đổi giờ phiên và mở đúng phiên trên web", async ({ page, context }) => {
  const path = "/api/forum/timeline";
  const response = await page.request.get(path);
  expect(response.ok()).toBeTruthy();
  const { timelineSessionIdsByYear } = (await response.json()).data.props;
  const title = "Phiên lịch trình kiểm thử";
  const site = await context.newPage();

  const dialog = await addRecord(page, "forum-sessions", "phiên diễn đàn");
  await field(dialog, "title").fill(title);
  await field(dialog, "editionYear").selectOption("2026");
  await field(dialog, "date").fill("2026-11-18");
  await field(dialog, "timeRange").fill("13:00 – 14:00");
  await saveRecord(dialog);
  try {
    const preview = await openSection(page, "forum", "timeline");
    const previewTimeline = preview.locator("#timeline");
    const row = page.getByRole("listitem").filter({ has: page.getByRole("checkbox", { name: new RegExp(title) }) });
    await expect(row).toBeVisible();

    const clear = page.getByRole("button", { name: "Bỏ chọn hết", exact: true });
    await clear.click();
    await page.getByRole("checkbox", { name: "Chọn cả ngày 18/11/2026", exact: true }).check();
    await expect(previewTimeline.locator("[data-timeline-day]")).toHaveCount(1);
    await expect(previewTimeline.locator('[data-timeline-day="2026-11-18"]').getByRole("link", { name: title })).toBeVisible();
    await clear.click();
    await row.getByRole("checkbox").check();

    await row.getByRole("button", { name: "Chỉnh ngày giờ", exact: true }).click();
    await row.getByLabel("Ngày diễn ra", { exact: true }).fill("2026-11-21");
    await row.getByLabel("Giờ bắt đầu", { exact: true }).fill("15:15");
    await row.getByLabel("Giờ kết thúc", { exact: true }).fill("16:20");
    await row.getByRole("button", { name: "Lưu ngày giờ", exact: true }).click();
    const movedPreview = previewTimeline.locator('[data-timeline-day="2026-11-21"]');
    await expect(movedPreview.getByRole("link", { name: title })).toBeVisible();
    await expect(movedPreview.getByText("15:15 – 16:20", { exact: true })).toBeVisible();
    await saveSection(page);

    await site.goto("/forum/2026");
    await expect(site.locator("#timeline [data-timeline-session]")).toHaveCount(1);
    const link = site.locator('#timeline [data-timeline-day="2026-11-21"]').getByRole("link", { name: title });
    await expect(link).toBeVisible();
    await link.click();
    const target = site.locator("#cac-phien article").filter({ has: site.getByRole("button", { name: new RegExp(title) }) });
    await expect(target.getByRole("button", { name: new RegExp(title) })).toHaveAttribute("aria-expanded", "true");
    await expect(target.getByText("21/11/2026", { exact: true })).toBeVisible();
    await expect(target.getByText("15:15 – 16:20", { exact: true })).toBeVisible();

    await page.goto("/admin/data?tab=forum-sessions");
    const saved = await editRecord(page, title);
    await expect(field(saved, "date")).toHaveValue("2026-11-21");
    await expect(field(saved, "timeRange")).toHaveValue("15:15 – 16:20");
    await saved.getByRole("button", { name: "Hủy", exact: true }).click();
  } finally {
    await patchSection(page, path, { timelineSessionIdsByYear: timelineSessionIdsByYear ?? {} });
    await page.goto("/admin/data?tab=forum-sessions");
    await deleteRecord(page, title);
    await site.close();
  }
});

test("lưu ý và nhãn giá trị đồng bộ trong bản xem trước và trang công khai", async ({ page, context }) => {
  const site = await context.newPage();
  const forumPath = "/api/forum/hero";
  const aboutPath = "/api/about/vision";
  const bannerPath = "/api/about/banner";
  const readProps = async (path: string) => {
    const response = await page.request.get(path);
    expect(response.ok()).toBeTruthy();
    return (await response.json()).data.props;
  };
  const oldHero = await readProps(forumPath);
  const oldVision = await readProps(aboutPath);
  const oldBanner = await readProps(bannerPath);
  const text = "Lịch tổ chức đang được cập nhật.";
  const badge = "01. GIÁ TRỊ KIỂM THỬ";
  try {
    const forum = await openSection(page, "forum", "hero");
    const enabled = page.getByRole("checkbox", { name: "Hiển thị dòng lưu ý" });
    await enabled.check();
    await page.getByRole("textbox", { name: "Nội dung lưu ý" }).fill(text);
    await expect(forum.getByText(text, { exact: false })).toBeVisible();
    await expect(forum.getByRole("list", { name: "Thông tin kỳ diễn đàn" }).locator("svg")).toHaveCount(0);
    await saveSection(page);
    await site.goto("/forum");
    await expect(site.getByText(text, { exact: false })).toBeVisible();
    await enabled.uncheck();
    await expect(forum.getByText(text, { exact: false })).toHaveCount(0);
    await saveSection(page);
    await site.reload();
    await expect(site.getByText(text, { exact: false })).toHaveCount(0);

    const about = await openSection(page, "about", "vision");
    const valueCardNote = page.getByRole("textbox", { name: "Dòng chữ dưới mỗi thẻ giá trị", exact: true });
    const note = "Chuẩn mực hành động REF";
    await valueCardNote.fill(note);
    await expect(about.getByText(note, { exact: true }).first()).toBeAttached();
    await page.getByRole("textbox", { name: "Nhãn giá trị (ví dụ 01. GIÁ TRỊ)", exact: true }).first().fill(badge);
    await expect(about.getByText(badge, { exact: true })).toBeVisible();
    await saveSection(page);
    await site.goto("/about");
    await expect(site.getByText(badge, { exact: true })).toBeVisible();
    await expect(site.locator("#tam-nhin-su-menh")).toBeVisible();
    const publicNote = site.getByText(note, { exact: true }).first();
    await expect(publicNote).toBeAttached();
    await valueCardNote.clear();
    await expect(about.getByText(note, { exact: true })).toHaveCount(0);
    await saveSection(page);
    await site.reload();
    await expect(publicNote).toHaveCount(0);
    await expect(site.locator("#tam-nhin-su-menh").getByText("Chuẩn mực HEF", { exact: true })).toHaveCount(0);

    const banner = await openSection(page, "about", "banner");
    const dateField = page.getByRole("textbox", { name: "Dòng ngày áp dụng", exact: true });
    const dateText = "Áp dụng từ 15/12/2026";
    await dateField.fill(dateText);
    await expect(banner.getByText(dateText, { exact: true })).toBeVisible();
    await saveSection(page);
    await site.reload();
    await expect(site.getByText(dateText, { exact: true })).toBeVisible();
    await dateField.clear();
    await expect(banner.getByText(dateText, { exact: true })).toHaveCount(0);
    await saveSection(page);
    await site.reload();
    await expect(site.getByText(dateText, { exact: true })).toHaveCount(0);
  } finally {
    await patchSection(page, forumPath, {
      noticeVisible: oldHero.noticeVisible ?? !oldHero.isDateConfirmed,
      note: oldHero.note ?? "Mốc ngày 18/11/2026 là kế hoạch công tác được trao đổi gần đây giữa các cơ quan thường trực. Ban Tổ Chức sẽ công bố thông cáo chính thức ngay sau khi hoàn tất thủ tục phê duyệt hành chính.",
    });
    await patchSection(page, aboutPath, { cards: oldVision.cards, valueCardNote: oldVision.valueCardNote ?? "Chuẩn mực HEF" });
    await patchSection(page, bannerPath, { effectiveDateText: oldBanner.effectiveDateText ?? "Áp dụng từ 03/11/2026" });
    await site.close();
  }
});

test("CMS tải tài liệu lên và khách tải tệp từ trang Diễn đàn", async ({ page, context }) => {
  const site = await context.newPage();
  const path = "/api/forum/resources";
  const original = (await (await page.request.get(path)).json()).data.props.cards;
  const pdf = Buffer.from("%PDF-1.4\nforum fixture\n%%EOF");
  let cloudUrl: string | undefined;
  await page.route("https://api.cloudinary.com/v1_1/hef-cms-e2e/raw/upload", async (route) => {
    const form = route.request().postData() ?? "";
    const id = form.match(/name="public_id"\r\n\r\n([^\r\n]+)/)?.[1];
    expect(id).toMatch(/^hef\/documents\/[a-f0-9-]+\.pdf$/);
    expect(form).toContain('name="signature"');
    const prefix = "https://res.cloudinary.com/hef-cms-e2e/raw/upload/";
    cloudUrl = `${prefix}fl_attachment:tai-lieu-kiem-thu/v123/${id}`;
    await route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: { secure_url: `${prefix}v123/${id}`, public_id: id, resource_type: "raw" },
    });
  });
  await context.route("https://res.cloudinary.com/hef-cms-e2e/raw/upload/**", (route) => route.fulfill({
    contentType: "application/pdf",
    headers: { "content-disposition": 'attachment; filename="tai-lieu-kiem-thu.pdf"' },
    body: pdf,
  }));

  try {
    const preview = await openSection(page, "forum", "resources");
    await page.getByRole("button", { name: "Thêm tài liệu", exact: true }).click();
    const list = page.getByRole("heading", { name: "Danh sách tài liệu", exact: true }).locator("../..");
    const card = list.locator("details").last();
    await card.locator("summary").click();
    const name = "Tài liệu kiểm thử tải về";
    await card.getByRole("textbox", { name: "Tiêu đề", exact: true }).fill(name);
    await card.getByRole("combobox", { name: "Nhóm tài liệu" }).selectOption("tham-luan");
    await card.locator('input[type="file"]').setInputFiles({ name: "tai-lieu-kiem-thu.pdf", mimeType: "application/pdf", buffer: pdf });
    await expect(card.getByRole("textbox", { name: "Đường dẫn tải tài liệu" })).toHaveValue(/fl_attachment:tai-lieu-kiem-thu/);
    await expect(preview.getByRole("link", { name: `Tải về: ${name}` })).toHaveAttribute("href", /fl_attachment/);
    await saveSection(page);
    await site.goto("/forum");
    const library = site.locator("#tai-lieu");
    await library.getByRole("button", { name: "Tham luận", exact: true }).click();
    const link = library.getByRole("link", { name: `Tải về: ${name}` });
    await expect(link).toHaveAttribute("href", cloudUrl!);
    const [download] = await Promise.all([site.waitForEvent("download"), link.click()]);
    expect(download.suggestedFilename()).toBe("tai-lieu-kiem-thu.pdf");
  } finally {
    await patchSection(page, path, { cards: original });
    await site.close();
  }
});

function catalogDialog(page: Page) {
  return page.getByRole("dialog");
}

function field(dialog: Locator, name: string) {
  return dialog.locator(`[name="${name}"]`);
}

async function addRecord(page: Page, tab: string, label: string) {
  await page.goto(`/admin/data?tab=${tab}`);
  await page.getByRole("button", { name: `Thêm ${label}`, exact: true }).click();
  return catalogDialog(page);
}

async function editRecord(page: Page, title: string) {
  await page.getByRole("button", { name: `Sửa ${title}`, exact: true }).click();
  return catalogDialog(page);
}

async function saveRecord(dialog: Locator) {
  await dialog.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(dialog).toBeHidden();
}

async function deleteRecord(page: Page, title: string) {
  await page.getByRole("button", { name: `Xóa ${title}`, exact: true }).click();
  const dialog = catalogDialog(page);
  await dialog.getByRole("button", { name: "Xác nhận xóa" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { name: title, exact: true })).toHaveCount(0);
}

async function getCatalog(page: Page): Promise<MasterDataOverview> {
  const response = await page.request.get("/api/catalog");
  expect(response.ok()).toBeTruthy();
  return (await response.json()).data;
}

async function patchSection(page: Page, path: string, values: Record<string, unknown>) {
  const response = await page.request.patch(path, { data: values });
  expect(response.ok(), await response.text()).toBeTruthy();
}

test("đổi tên phân loại dự án, cập nhật dự án và xóa trang chi tiết", async ({ page, context }) => {
  const categoryName = "Phân loại dự án kiểm thử";
  const renamedCategory = `${categoryName} mới`;
  const name = "Dự án kiểm thử CMS";
  const updated = `${name} đã sửa`;
  const site = await context.newPage();
  let dialog = await addRecord(page, "project-categories", "phân loại dự án");
  await field(dialog, "name").fill(categoryName);
  await saveRecord(dialog);
  await expect(page.getByText("Đã tạo mục mới", { exact: true })).toBeVisible();

  dialog = await addRecord(page, "projects", "dự án");
  await field(dialog, "name").fill(name);
  await field(dialog, "slug").fill("du-an-kiem-thu-cms");
  await field(dialog, "location").fill("Hà Nội");
  await field(dialog, "categoryId").selectOption({ label: categoryName });
  await field(dialog, "description").fill("Nội dung dự án kiểm thử đồng bộ.");
  await saveRecord(dialog);

  await site.goto("/projects/du-an-kiem-thu-cms");
  await expect(site.getByRole("heading", { name, exact: true })).toBeVisible();
  dialog = await editRecord(page, name);
  await field(dialog, "name").fill(updated);
  await saveRecord(dialog);
  await page.goto("/admin/data?tab=project-categories");
  dialog = await editRecord(page, categoryName);
  await field(dialog, "name").fill(renamedCategory);
  await saveRecord(dialog);

  await site.reload();
  await expect(site.getByRole("heading", { name: updated, exact: true })).toBeVisible();
  await expect(site.getByText(renamedCategory, { exact: true }).first()).toBeVisible();

  await page.goto("/admin/data?tab=projects");
  await deleteRecord(page, updated);
  expect((await site.reload())?.status()).toBe(404);
  await page.goto("/admin/data?tab=project-categories");
  await deleteRecord(page, renamedCategory);
  await expect(page.getByText("Đã xóa mục", { exact: true })).toBeVisible();
  await site.close();
});

async function editNewsRecord(page: Page, title: string) {
  await page.getByRole("link", { name: `Sửa ${title}`, exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/data\/news\/[^/?]+$/);
  await expect(catalogDialog(page)).toHaveCount(0);
  return page.getByRole("form", { name: "Sửa bài viết" });
}

async function saveNewsRecord(page: Page, form: Locator) {
  await form.getByRole("button", { name: "Lưu bài viết", exact: true }).click();
  await expect(page).toHaveURL("/admin/data?tab=news");
}

test("bài viết Jodit đồng bộ ảnh và video khi xuất bản, chỉnh sửa, lưu trữ và xóa", async ({ page, context }) => {
  const category = "Chuyên mục kiểm thử CMS";
  const updatedCategory = `${category} mới`;
  const title = "Bài viết thử nghiệm Jodit";
  const updated = `${title} đã sửa`;
  const slug = "bai-viet-thu-nghiem-jodit";
  const updatedSlug = "bai-viet-thu-nghiem-jodit-da-sua";
  const site = await context.newPage();
  const imageUrl = "/images/partners/vtv.png";
  const videoUrl = "https://res.cloudinary.com/hef-cms-e2e/video/upload/hef/news/cms-test.mp4";
  const pendingImage = Promise.withResolvers<void>();
  await page.route("**/api/admin/media/images", async (route) => {
    await pendingImage.promise;
    await route.fulfill({ json: { data: { url: imageUrl } } });
  });
  const pendingVideo = Promise.withResolvers<void>();
  await page.route("https://api.cloudinary.com/v1_1/hef-cms-e2e/video/upload", async (route) => {
    await pendingVideo.promise;
    const params = route.request().postData() ?? "";
    expect(params).toContain('name="signature"');
    expect(params).toContain('name="file"; filename="cms-test.mp4"');
    await route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      json: { resource_type: "video", secure_url: videoUrl },
    });
  });
  let dialog = await addRecord(page, "news-categories", "chuyên mục tin");
  await field(dialog, "name").fill(category);
  await saveRecord(dialog);
  await page.goto("/admin/data?tab=news");
  await page.getByRole("link", { name: "Thêm bài viết", exact: true }).click();
  await expect(page).toHaveURL("/admin/data/news/new");
  await expect(catalogDialog(page)).toHaveCount(0);
  let articleForm = page.getByRole("form", { name: "Thêm bài viết" });
  await field(articleForm, "title").fill(title);
  await expect(articleForm.getByLabel("Tên trong đường dẫn")).toHaveValue(slug);
  await field(articleForm, "categoryId").selectOption({ label: category });
  await field(articleForm, "excerpt").fill("Tóm tắt từ trình soạn thảo kiểm thử.");
  let editor = articleForm.getByLabel("Soạn nội dung bài viết", { exact: true });
  await editor.fill("Đoạn đầu tiên từ Jodit.");
  const imageChooser = page.waitForEvent("filechooser");
  await articleForm.getByRole("button", { name: "Tải ảnh lên" }).click();
  await (await imageChooser).setFiles({
    name: "Ảnh minh họa.png", mimeType: "image/png", buffer: Buffer.from("fixture"),
  });
  try {
    await expect(articleForm.locator('[role="status"]').filter({ hasText: "Đang tải ảnh…" }).locator("[data-loading-spinner]")).toBeVisible();
  } finally {
    pendingImage.resolve();
  }
  await expect(editor.getByAltText("Ảnh minh họa")).toHaveAttribute("src", imageUrl);
  const videoChooser = page.waitForEvent("filechooser");
  await articleForm.getByRole("button", { name: "Tải video lên" }).click();
  await (await videoChooser).setFiles({
    name: "cms-test.mp4", mimeType: "video/mp4", buffer: Buffer.from("fixture"),
  });
  try {
    await expect(articleForm.locator('[role="status"]').filter({ hasText: "Đang tải video…" }).locator("[data-loading-spinner]")).toBeVisible();
  } finally {
    pendingVideo.resolve();
  }
  await expect(editor.locator("video")).toHaveAttribute("src", videoUrl);
  await articleForm.getByRole("button", { name: "Xem trước bài viết", exact: true }).click();
  const preview = page.getByRole("dialog", { name: "Xem trước bài viết", exact: true });
  await expect(preview.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await expect(preview.getByRole("contentinfo")).toBeVisible();
  await expect(preview.getByRole("complementary")).toBeVisible();
  await expect(preview.getByText("Tóm tắt từ trình soạn thảo kiểm thử.", { exact: true })).toBeVisible();
  await expect(preview.getByText(/Đoạn đầu tiên từ Jodit/)).toBeVisible();
  await expect(preview.getByAltText("Ảnh minh họa")).toHaveAttribute("src", imageUrl);
  await expect(preview.locator(`video[src="${videoUrl}"]`)).toHaveJSProperty("controls", true);
  await preview.getByRole("button", { name: "Đóng bản xem trước" }).click();
  await expect(editor).toBeVisible();
  await saveNewsRecord(page, articleForm);
  expect((await site.goto(`/news/${slug}`))?.status()).toBe(404);

  articleForm = await editNewsRecord(page, title);
  await page.reload();
  await field(articleForm, "title").fill(updated);
  await expect(articleForm.getByLabel("Tên trong đường dẫn")).toHaveValue(slug);
  await field(articleForm, "status").selectOption("PUBLISHED");
  editor = articleForm.getByLabel("Soạn nội dung bài viết", { exact: true });
  await expect(editor.getByAltText("Ảnh minh họa")).toBeVisible();
  await expect(editor.locator("video")).toHaveAttribute("src", videoUrl);
  await editor.press("Control+Home");
  await page.keyboard.insertText("Cập nhật từ Jodit. ");
  await saveNewsRecord(page, articleForm);
  await site.reload();
  await expect(site).toHaveURL("/news/" + slug);
  await expect(site.getByRole("heading", { name: updated, exact: true })).toBeVisible();
  await expect(site.getByText(/Cập nhật từ Jodit\./)).toBeVisible();
  await expect(site.getByAltText("Ảnh minh họa")).toHaveAttribute("src", imageUrl);
  await expect(site.locator(`video[src="${videoUrl}"]`)).toHaveJSProperty("controls", true);

  articleForm = await editNewsRecord(page, updated);
  await articleForm.getByLabel("Tên trong đường dẫn").fill(updatedSlug);
  await saveNewsRecord(page, articleForm);
  await site.goto("/news/" + updatedSlug);
  await expect(site.getByRole("heading", { name: updated, exact: true })).toBeVisible();

  await page.goto("/admin/data?tab=news-categories");
  dialog = await editRecord(page, category);
  await field(dialog, "name").fill(updatedCategory);
  await saveRecord(dialog);
  await site.reload();
  await expect(site.getByText(updatedCategory, { exact: true }).first()).toBeVisible();

  await page.goto("/admin/data?tab=news");
  articleForm = await editNewsRecord(page, updated);
  await field(articleForm, "status").selectOption("ARCHIVED");
  await saveNewsRecord(page, articleForm);
  expect((await site.reload())?.status()).toBe(404);
  await deleteRecord(page, updated);
  expect((await site.reload())?.status()).toBe(404);
  await page.goto("/admin/data?tab=news-categories");
  await deleteRecord(page, updatedCategory);
  await site.close();
});

test("quản lý nhóm logo dùng chung, chọn nơi hiển thị và cập nhật logo", async ({ page, context }) => {
  const name = "Đối tác kiểm thử nội dung";
  const updated = `${name} mới`;
  const title = "Nhóm logo kiểm thử nội dung";
  const site = await context.newPage();
  const organizers = "Ban Tổ Chức & Cơ Quan Chủ Trì";
  const sponsors = "Đơn Vị Tài Trợ & Đồng Hành";
  for (const { path, visible, hidden } of [
    { path: "/", visible: [organizers, sponsors], hidden: [] },
    { path: "/about", visible: [organizers], hidden: [sponsors] },
    { path: "/forum", visible: [sponsors], hidden: [organizers] },
  ]) {
    await site.goto(path);
    for (const heading of visible) await expect(site.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    for (const heading of hidden) await expect(site.getByRole("heading", { name: heading, exact: true })).toHaveCount(0);
  }
  const saveGroups = async () => {
    await page.getByRole("button", { name: "Lưu nhóm logo" }).click();
    await expect(page.getByText("Đã lưu các nhóm logo.", { exact: true })).toBeVisible();
  };
  await page.goto("/admin/logos");
  await page.getByRole("button", { name: "Thêm nhóm logo" }).click();
  await page.getByLabel("Tên nhóm logo").fill(title);
  await page.getByRole("checkbox", { name: "Diễn đàn", exact: true }).check();
  await page.getByRole("checkbox", { name: "Liên hệ", exact: true }).check();
  await page.getByRole("button", { name: "Tải logo mới" }).click();
  await page.getByLabel("Tên đơn vị").fill(name);
  await page.getByLabel("Ảnh logo").fill("/images/partners/vtv.png");
  await page.getByRole("button", { name: "Thêm logo", exact: true }).click();
  await expect(page.getByRole("checkbox", { name })).toBeChecked();

  const preview = page.getByRole("region", { name: "Xem trước logo" });
  for (const slug of ["home", "forum", "contact"]) {
    await page.getByLabel("Trang xem trước").selectOption(slug);
    await expect(preview.getByAltText(name, { exact: true })).toBeVisible();
  }
  await page.getByLabel("Trang xem trước").selectOption("about");
  await expect(preview.getByRole("heading", { name: title })).toHaveCount(0);
  await saveGroups();

  for (const path of ["/", "/forum", "/forum/2026", "/contact"]) {
    await site.goto(path);
    await expect(site.getByRole("heading", { name: title }), `Logo mới xuất hiện sau khi lưu ở ${path}`).toBeVisible();
    await expect(site.getByAltText(name, { exact: true })).toBeVisible();
  }
  await site.goto("/about");
  await expect(site.getByRole("heading", { name: title })).toHaveCount(0);

  await page.goto("/admin/data?tab=organizations");
  const dialog = await editRecord(page, name);
  await field(dialog, "name").fill(updated);
  await saveRecord(dialog);
  await site.goto("/contact");
  await expect(site.getByAltText(updated, { exact: true })).toBeVisible();

  await page.goto("/admin/logos");
  await page.getByRole("button", { name: new RegExp(title) }).click();
  await page.getByRole("checkbox", { name: "Liên hệ", exact: true }).uncheck();
  await saveGroups();
  await site.reload();
  await expect(site.getByRole("heading", { name: title })).toHaveCount(0);

  await page.goto("/admin/data?tab=organizations");
  await deleteRecord(page, updated);
  await site.goto("/forum");
  await expect(site.getByAltText(updated, { exact: true })).toHaveCount(0);
  await expect(site.getByRole("heading", { name: title })).toHaveCount(0);

  await page.goto("/admin/logos");
  await page.getByRole("button", { name: new RegExp(title) }).click();
  await page.getByRole("button", { name: "Xóa nhóm" }).click();
  await saveGroups();
  await page.reload();
  await expect(page.getByRole("button", { name: new RegExp(title) })).toHaveCount(0);
  await site.close();
});

test("phiên chưa gắn kỳ, phiên chưa có diễn giả, sửa hồ sơ và xóa quan hệ", async ({ page, context }) => {
  const speaker = "Diễn giả kiểm thử";
  const updatedSpeaker = `${speaker} mới`;
  const session = "Phiên tọa đàm kiểm thử";
  const updatedSession = `${session} đã sửa`;
  const site = await context.newPage();
  let dialog = await addRecord(page, "speakers", "diễn giả");
  await field(dialog, "name").fill(speaker);
  await field(dialog, "title").fill("Nhà nghiên cứu");
  await field(dialog, "organization").fill("Đơn vị kiểm thử");
  await saveRecord(dialog);
  dialog = await addRecord(page, "forum-sessions", "phiên diễn đàn");
  await field(dialog, "title").fill(session);
  await saveRecord(dialog);

  await site.goto("/forum");
  await expect(site.getByText(session, { exact: true })).toHaveCount(0);
  dialog = await editRecord(page, session);
  await field(dialog, "title").fill(updatedSession);
  await field(dialog, "editionYear").selectOption("2026");
  await saveRecord(dialog);
  await site.reload();
  const sessionButton = site.getByRole("button", { name: new RegExp(updatedSession) });
  const sessionCard = site.locator("#cac-phien article").filter({ has: sessionButton });
  await expect(sessionCard.getByText(/Phiên này chưa có diễn giả/)).toBeVisible();

  dialog = await editRecord(page, updatedSession);
  await dialog.getByRole("checkbox", { name: speaker }).check();
  await saveRecord(dialog);
  await page.goto("/admin/data?tab=speakers");
  dialog = await editRecord(page, speaker);
  await field(dialog, "name").fill(updatedSpeaker);
  await saveRecord(dialog);

  await site.goto("/forum/2026");
  await site.locator("#dien-gia").getByRole("button", { name: new RegExp(updatedSpeaker) }).click();
  await site.getByRole("dialog").getByRole("link", { name: new RegExp(updatedSession) }).click();
  await expect(sessionButton).toHaveAttribute("aria-expanded", "true");
  await expect(sessionCard.getByText(updatedSpeaker, { exact: true })).toBeVisible();
  await deleteRecord(page, updatedSpeaker);
  await site.reload();
  await expect(sessionCard.getByText(/Phiên này chưa có diễn giả/)).toBeVisible();

  await page.goto("/admin/data?tab=forum-sessions");
  await deleteRecord(page, updatedSession);
  await site.reload();
  await expect(sessionButton).toHaveCount(0);
  await site.close();
});

test("kỳ giải thưởng và hạng mục đã chọn cập nhật trên web và biến mất sau khi xóa", async ({ page, context }) => {
  const category = "Hạng mục giải thưởng kiểm thử";
  const newCategory = `${category} mới`;
  const award = "Kỳ giải thưởng kiểm thử";
  const newAward = `${award} mới`;
  const site = await context.newPage();
  let dialog = await addRecord(page, "award-categories", "hạng mục giải thưởng");
  await field(dialog, "name").fill(category);
  await saveRecord(dialog);
  dialog = await addRecord(page, "awards", "kỳ giải thưởng");
  await field(dialog, "name").fill(award);
  await field(dialog, "year").fill("2049");
  await field(dialog, "theme").fill("Chủ đề kỳ kiểm thử");
  await field(dialog, "nominationDeadline").fill("2049-10-15T17:00");
  await dialog.getByRole("checkbox", { name: category, exact: true }).check();
  await saveRecord(dialog);

  const preview = await openSection(page, "awards", "hero");
  const { id } = (await getCatalog(page)).awards.find(({ name }) => name === award)!;
  await page.getByLabel("Kỳ giải thưởng hiển thị").selectOption(id);
  await expect(preview.getByRole("heading", { name: award, exact: true })).toBeVisible();
  await saveSection(page);
  await site.goto("/awards");
  await expect(site.getByRole("heading", { name: award, exact: true })).toBeVisible();
  await expect(site.getByText(category, { exact: true }).first()).toBeVisible();

  await page.goto("/admin/data?tab=awards");
  dialog = await editRecord(page, award);
  await field(dialog, "name").fill(newAward);
  await saveRecord(dialog);
  await page.goto("/admin/data?tab=award-categories");
  dialog = await editRecord(page, category);
  await field(dialog, "name").fill(newCategory);
  await saveRecord(dialog);
  await site.reload();
  await expect(site.getByRole("heading", { name: newAward, exact: true })).toBeVisible();
  await expect(site.getByText(newCategory, { exact: true }).first()).toBeVisible();

  await page.goto("/admin/data?tab=awards");
  await deleteRecord(page, newAward);
  await site.reload();
  await expect(site.getByRole("heading", { name: newAward, exact: true })).toHaveCount(0);
  await expect(site.getByText(newCategory, { exact: true })).toHaveCount(0);
  await page.goto("/admin/data?tab=award-categories");
  await deleteRecord(page, newCategory);
  await patchSection(page, "/api/awards/hero", { awardId: null });
  await site.close();
});

test("xóa hồ sơ đề cử khỏi danh sách và khỏi bản xem trước", async ({ page, context }) => {
  const preview = await openSection(page, "awards", "nominees");
  const title = "Hồ sơ đề cử kiểm thử";
  await page.getByRole("button", { name: "Thêm hồ sơ đề cử" }).click();
  const nominee = page.locator("fieldset").filter({
    has: page.getByLabel("Tên cá nhân hoặc tập thể", { exact: true }),
  }).last();
  await nominee.getByLabel("Tên cá nhân hoặc tập thể").fill(title);
  await nominee.getByLabel("Hạng mục đề cử").fill("Sáng kiến phát triển");
  await nominee.getByLabel("Thông tin giới thiệu").fill("Giới thiệu hồ sơ đề cử đã biên tập.");
  await expect(preview.getByText(title, { exact: true })).toBeVisible();
  await saveSection(page);
  const site = await context.newPage();
  await site.goto("/awards");
  await expect(site.getByText(title, { exact: true })).toBeVisible();
  await nominee.getByRole("button", { name: "Xóa hồ sơ", exact: true }).click();
  await expect(preview.getByText(title, { exact: true })).toHaveCount(0);
  await saveSection(page);
  await site.reload();
  await expect(site.getByText(title, { exact: true })).toHaveCount(0);
  await site.close();
});

test("logo có sẵn chữ và thông tin chia sẻ đồng bộ từ CMS ra website", async ({ page, context }) => {
  const site = await context.newPage();
  await page.goto("/admin/settings");
  const brandTab = page.getByRole("tab", { name: "Thương hiệu", exact: true });
  const metadataTab = page.getByRole("tab", { name: "Thông tin chia sẻ", exact: true });
  const logoMode = page.getByRole("combobox", { name: "Kiểu logo", exact: true });
  const logo = page.getByLabel("Logo website", { exact: true });
  const brandTitle = await page.getByLabel("Tên hiển thị", { exact: true }).inputValue();
  const brandSubtitle = await page.getByLabel("Tên tiếng Việt / tên phụ", { exact: true }).inputValue();
  const originalLogo = await logo.inputValue();
  const originalMode = await logoMode.inputValue();
  const logoScale = page.getByRole("slider", { name: "Kích cỡ logo", exact: true });
  const compactScale = page.getByRole("slider", { name: "Kích cỡ logo gọn trong CMS", exact: true });
  const originalCompactScale = (await (await page.request.get("/api/site-settings")).json()).data.brand.compactLogoScale;
  const originalScale = await logoScale.inputValue();
  const globalTitle = page.getByLabel("Tiêu đề mặc định", { exact: true });
  const globalDescription = page.getByRole("textbox", { name: "Mô tả mặc định", exact: true });
  const globalImage = page.getByLabel("Ảnh chia sẻ mặc định", { exact: true });
  const setupImage = "https://example.test/share-default.jpg";
  const pageImage = "https://example.test/share-page.jpg";
  const saveSiteSettings = async () => {
    await page.getByRole("button", { name: "Lưu cấu hình", exact: true }).click();
    await expect(page.getByText("Đã lưu thay đổi", { exact: true })).toBeVisible();
  };

  await metadataTab.click();
  const originalMeta = [await globalTitle.inputValue(), await globalDescription.inputValue(), await globalImage.inputValue()];
  try {
    await brandTab.click();
    await logoMode.selectOption("wordmark");
    await logo.fill("/images/partners/vtv.svg");
    await logoScale.press("End");
    await compactScale.press("Home");
    const preview = page.getByRole("complementary", { name: "Xem trước nhận diện" });
    await expect(preview.getByRole("img", { name: brandSubtitle, exact: true }).first()).toHaveCSS("scale", "2");

    await metadataTab.click();
    await globalTitle.fill("Diễn đàn Kinh tế Kỉ lục kiểm thử");
    await globalDescription.fill("Mô tả chia sẻ mặc định kiểm thử.");
    await globalImage.fill(setupImage);
    await saveSiteSettings();

    await site.goto("/");
    const banner = site.getByRole("banner");
    await expect(banner.getByRole("img", { name: brandSubtitle, exact: true })).toHaveCSS("scale", "2");
    await expect(banner.getByText(brandTitle, { exact: true })).toHaveCount(0);
    await expect(site.getByRole("contentinfo").getByRole("img", { name: brandSubtitle, exact: true })).toBeVisible();
    await expect(site).toHaveTitle(/Diễn đàn Kinh tế Kỷ lục kiểm thử/);
    await expect(site.locator('meta[name="description"]')).toHaveAttribute("content", "Mô tả chia sẻ mặc định kiểm thử.");
    await expect(site.locator('meta[property="og:image"]')).toHaveAttribute("content", setupImage);

    await site.goto("/admin/dashboard");
    const adminBrand = site.getByRole("link", { name: "Tổng quan quản trị", exact: true });
    await expect(adminBrand).toHaveText("");
    const adminLogo = adminBrand.getByRole("img");
    await expect(adminLogo).toHaveAttribute("src", "/images/partners/vtv.svg");
    await expect(adminLogo).toHaveCSS("scale", "0.75");

    const desktopViewport = site.viewportSize();
    await site.setViewportSize({ width: 390, height: 844 });
    const mobileLogo = site.getByRole("banner").getByRole("img", { name: brandSubtitle, exact: true });
    await expect(mobileLogo).toBeVisible();
    await site.getByRole("button", { name: "Mở menu quản trị" }).click();
    const mobileMenu = site.getByRole("dialog", { name: "Menu quản trị" });
    await expect(mobileMenu.getByRole("img", { name: brandSubtitle, exact: true })).toBeVisible();
    await expect(mobileMenu.getByText("Quản trị REF", { exact: true })).toHaveCount(0);
    await mobileMenu.getByRole("button", { name: "Đóng menu quản trị" }).click();
    if (desktopViewport) await site.setViewportSize(desktopViewport);

    await site.goto("/login");
    const loginLogo = site.getByRole("img", { name: brandSubtitle, exact: true });
    await expect(loginLogo).toHaveAttribute("src", "/images/partners/vtv.svg");
    await expect(loginLogo).toHaveCSS("scale", "2");
    await expect(site.locator('link[rel="icon"]')).toHaveAttribute("href", /favicon\.ico/);

    await brandTab.click();
    await logoMode.selectOption("icon");
    await saveSiteSettings();
    await site.goto("/");
    await expect(banner.getByText(brandTitle, { exact: true })).toBeVisible();
    await expect(banner.locator('img[src="/images/partners/vtv.svg"]')).toHaveAttribute("alt", "");

    await logo.fill("");
    await saveSiteSettings();
    await site.goto("/login");
    await expect(site.locator('img[src="/images/brand/ref-mark.png"]')).toBeVisible();
    await site.goto("/admin/dashboard");
    await expect(site.getByRole("link", { name: "Tổng quan quản trị", exact: true }).locator('img[src="/images/brand/ref-mark.png"]')).toBeVisible();

    await page.goto("/admin/pages/contact");
    await metadataTab.click();
    const pageTitle = page.getByLabel("Tiêu đề trên tab trình duyệt", { exact: true });
    const pageDescription = page.getByRole("textbox", { name: "Mô tả tìm kiếm và chia sẻ", exact: true });
    const image = page.getByLabel("Ảnh khi chia sẻ trang", { exact: true });
    const canonical = page.getByLabel("Đường dẫn chính của trang", { exact: true });
    const previous = [await pageTitle.inputValue(), await pageDescription.inputValue(), await image.inputValue(), await canonical.inputValue()];
    const savePage = async () => {
      await page.getByRole("button", { name: "Lưu thông tin trang", exact: true }).click();
      await expect(page.getByText("Đã lưu thông tin trang.", { exact: true })).toBeVisible();
    };

    try {
      await pageTitle.fill("Liên hệ kiểm thử");
      await pageDescription.fill("Mô tả riêng của trang liên hệ.");
      await image.fill(pageImage);
      await canonical.fill("https://example.test/lien-he");
      await savePage();

      await site.goto("/contact");
      await expect(site).toHaveTitle(/Liên hệ kiểm thử/);
      await expect(site.locator('meta[property="og:description"]')).toHaveAttribute("content", "Mô tả riêng của trang liên hệ.");
      await expect(site.locator('meta[property="og:image"]')).toHaveAttribute("content", pageImage);
      await expect(site.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://example.test/lien-he");
    } finally {
      await pageTitle.fill(previous[0]);
      await pageDescription.fill(previous[1]);
      await image.fill(previous[2]);
      await canonical.fill(previous[3]);
      await savePage();
    }
  } finally {
    await page.goto("/admin/settings");
    await logoMode.selectOption(originalMode);
    await logoScale.evaluate((slider: HTMLInputElement, scale) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(slider, scale);
      slider.dispatchEvent(new Event("input", { bubbles: true }));
    }, originalScale);
    if (originalCompactScale == null) {
      await page.getByRole("button", { name: "Dùng kích cỡ logo chung", exact: true }).click();
    } else {
      await compactScale.evaluate((slider: HTMLInputElement, scale) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(slider, String(scale));
        slider.dispatchEvent(new Event("input", { bubbles: true }));
      }, originalCompactScale);
    }
    await logo.fill(originalLogo);
    await metadataTab.click();
    await globalTitle.fill(originalMeta[0]);
    await globalDescription.fill(originalMeta[1]);
    await globalImage.fill(originalMeta[2]);
    await saveSiteSettings();
    await site.close();
  }
});

test("nhận diện mới được dùng đồng thời trên website, CMS và đăng nhập", async ({ page, context }) => {
  const site = await context.newPage();
  await page.goto("/admin/settings");
  const shortName = page.getByLabel("Tên viết tắt", { exact: true });
  const subtitle = page.getByLabel("Tên tiếng Việt / tên phụ", { exact: true });
  const slogan = page.getByLabel("Khẩu hiệu", { exact: true });
  const icon = page.getByLabel("Biểu tượng tab và CMS", { exact: true });
  const bodyFont = page.getByRole("combobox", { name: "Kiểu chữ nội dung", exact: true });
  const color = page.getByRole("textbox", { name: /mã màu.*chủ đạo/i });
  const fields = [shortName, subtitle, slogan, icon, bodyFont, color];
  const original = await Promise.all(fields.map((field) => field.inputValue()));
  const save = async () => {
    await page.getByRole("button", { name: "Lưu cấu hình", exact: true }).click();
    await expect(page.getByText("Đã lưu thay đổi", { exact: true })).toBeVisible();
  };

  try {
    await shortName.fill("REF QA");
    await subtitle.fill("Diễn đàn Kiểm thử đồng bộ");
    await slogan.fill("Khẩu hiệu kiểm thử nhận diện");
    await icon.fill("/images/partners/vtv.png");
    await bodyFont.selectOption("arial");
    await color.fill("#274e77");
    const preview = page.getByRole("complementary", { name: "Xem trước nhận diện" });
    await expect(preview.getByText("Quản trị REF QA", { exact: true })).toHaveCount(0);
    await expect(preview.locator('img[src="/images/partners/vtv.png"]')).toBeVisible();
    await save();
    await expect(page.getByRole("link", { name: "Tổng quan quản trị" })).toHaveText("");

    for (const path of ["/", "/admin/dashboard", "/login"]) {
      await site.goto(path);
      await expect(site.locator('link[rel="icon"]')).toHaveAttribute("href", /vtv\.png$/);
      await expect.poll(() => site.locator("body").evaluate((body) => getComputedStyle(body).getPropertyValue("--primary").trim())).toBe("#274e77");
      await expect.poll(() => site.locator("body").evaluate((body) => getComputedStyle(body).fontFamily)).toMatch(/^Arial/i);
    }
    await expect(site.getByText("Đăng nhập CMS REF QA", { exact: true })).toBeVisible();
    await expect(site.getByText("Khẩu hiệu kiểm thử nhận diện", { exact: true })).toBeVisible();
    await site.goto("/admin/dashboard");
    await expect(site.getByRole("banner").getByText("Diễn đàn Kiểm thử đồng bộ")).toBeVisible();
    await expect(site.getByRole("link", { name: "Tổng quan quản trị" }).locator('img[src="/images/partners/vtv.png"]')).toBeVisible();
    await site.goto("/about/council");
    await expect(site.getByRole("heading", { name: "Hội đồng Diễn đàn Kiểm thử đồng bộ", exact: true })).toBeVisible();
    await site.goto("/about/executive");
    await expect(site.getByRole("heading", { name: "Ban Điều hành Diễn đàn Kiểm thử đồng bộ", exact: true })).toBeVisible();
    await site.goto("/forum/2026");
    await expect(site).toHaveTitle(/Kỳ Diễn đàn Kiểm thử đồng bộ 2026/);
    await site.goto("/admin/inbox");
    await expect(site.getByRole("heading", { name: "Hộp thư liên hệ" })).toHaveCSS("color", "rgb(39, 78, 119)");
  } finally {
    for (const [index, field] of fields.entries()) {
      if (field === bodyFont) await bodyFont.selectOption(original[index]);
      else await field.fill(original[index]);
    }
    await save();
    await site.close();
  }
});

test("gắn quảng cáo từ danh mục và đồng bộ khi sửa trên nhiều bài", async ({ page, context }) => {
  const [article, other] = (await getCatalog(page)).news.filter(({ status }) => status === "PUBLISHED");
  const text = "Quảng cáo kiểm thử dùng chung";
  const imageUrl = "/images/partners/vtv.png";
  const site = await context.newPage();
  const adsPath = "/admin/data?tab=news-ads";
  const ads = site.getByRole("region", { name: "Quảng cáo", exact: true });
  const ad = ads.getByRole("link", { name: text, exact: true });
  const selection = page.getByLabel("Quảng cáo của bài viết");
  const restoreDefaults: string[] = [];
  const openEditor = (id: string) => page.goto("/admin/data/news/" + id);
  const saveArticle = async () => {
    await page.getByRole("button", { name: "Lưu bài viết", exact: true }).click();
    await expect(page).toHaveURL("/admin/data?tab=news");
  };

  try {
    await page.goto("/admin/data?tab=news");
    await page.getByRole("link", { name: "Quảng cáo tin tức" }).click();
    await expect(page).toHaveURL(adsPath);
    await page.getByRole("button", { name: "Thêm quảng cáo", exact: true }).click();
    let dialog = catalogDialog(page);
    await field(dialog, "title").fill(text);
    await field(dialog, "href").fill("/projects");
    await field(dialog, "visible").check();
    await page.route("**/api/admin/media/images", (route) => route.fulfill({ json: { data: { url: imageUrl } } }));
    const chooser = page.waitForEvent("filechooser");
    await dialog.getByRole("button", { name: "Thêm ảnh", exact: true }).click();
    await (await chooser).setFiles({ name: "banner.png", mimeType: "image/png", buffer: Buffer.from("fixture") });
    await expect(field(dialog, "imageUrl")).toHaveValue(imageUrl);
    await saveRecord(dialog);

    await site.goto("/news/" + other.slug);
    await expect(ad).toHaveCount(0);

    for (const item of [article, other]) {
      await openEditor(item.id);
      if (await selection.inputValue() === "default") restoreDefaults.push(item.id);
      await selection.selectOption("selected");
      await page.getByRole("checkbox", { name: text, exact: true }).check();
      if (item === article) {
        await page.getByRole("button", { name: "Xem trước bài viết", exact: true }).click();
        const preview = page.getByRole("dialog", { name: "Xem trước bài viết" });
        await expect(preview.getByRole("link", { name: text, exact: true })).toHaveAttribute("href", "/projects");
        await preview.getByRole("button", { name: "Đóng bản xem trước" }).click();
      }
      await saveArticle();
      await site.goto("/news/" + item.slug);
      await expect(ad.locator("img")).toHaveAttribute("src", /vtv\.png/);
      await expect(ad).toHaveAttribute("href", "/projects");
    }

    await site.goto("/news/" + article.slug);
    await expect(ads).toHaveCSS("position", "sticky");
    const heights = await ads.getByRole("link").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height));
    await site.locator("article").evaluate((content) => { content.style.minHeight = "4000px"; });
    expect(await ads.getByRole("link").evaluateAll((links) => links.map((link) => link.getBoundingClientRect().height))).toEqual(heights);
    const stickyTop = await ads.evaluate((section) => {
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + 250, behavior: "instant" });
      return parseFloat(getComputedStyle(section).top);
    });
    await expect.poll(() => ads.evaluate((section) => Math.round(section.getBoundingClientRect().top))).toBe(stickyTop);

    await page.goto(adsPath);
    dialog = await editRecord(page, text);
    await field(dialog, "href").fill("/awards");
    await saveRecord(dialog);
    dialog = await editRecord(page, text);
    await expect(field(dialog, "visible")).toBeChecked();
    await expect(field(dialog, "imageUrl")).toHaveValue(imageUrl);
    await dialog.getByRole("button", { name: "Đóng", exact: true }).click();
    for (const item of [article, other]) {
      await site.goto("/news/" + item.slug);
      await expect(ad).toHaveAttribute("href", "/awards");
    }
    await ad.click();
    await expect(site).toHaveURL("/awards");

    await page.goto(adsPath);
    await deleteRecord(page, text);
    for (const item of [article, other]) {
      await site.goto("/news/" + item.slug);
      await expect(ad).toHaveCount(0);
    }
  } finally {
    await page.goto(adsPath);
    if (await page.getByRole("button", { name: "Xóa " + text, exact: true }).count()) await deleteRecord(page, text);
    for (const id of restoreDefaults) {
      await openEditor(id);
      await selection.selectOption("default");
      await saveArticle();
    }
    await site.close();
  }
});

test("đổi logo, đổi màu và thêm rồi xóa liên kết ở chân trang", async ({ page, context }) => {
  const site = await context.newPage();
  await page.goto("/admin/settings");
  const color = page.getByRole("textbox", { name: /mã màu.*chủ đạo/i });
  const logo = page.getByRole("textbox", { name: "Logo website", exact: true });
  const originalColor = await color.inputValue();
  const originalLogo = await logo.inputValue();
  const save = async () => {
    await page.getByRole("button", { name: "Lưu cấu hình", exact: true }).click();
    await expect(page.getByText("Đã lưu thay đổi", { exact: true })).toBeVisible();
  };

  await color.fill("#315678");
  await logo.fill("/images/partners/vtv.png");
  await expect(page.getByRole("complementary", { name: "Xem trước nhận diện" }).locator('[style*="--primary: #315678"]')).toHaveCount(1);
  await save();
  await site.goto("/");
  await expect(site.locator('[style*="--primary:#315678"], [style*="--primary: #315678"]').first()).toBeVisible();
  await expect(site.getByRole("banner").locator('img[src*="vtv.png"]').first()).toBeVisible();

  await page.getByRole("tab", { name: "Chân trang", exact: true }).click();
  const group = page.getByRole("button", { name: "Thêm liên kết", exact: true }).first().locator("..");
  await group.getByRole("button", { name: "Thêm liên kết", exact: true }).click();
  const label = "Liên kết kiểm thử CMS";
  await group.getByLabel("Chữ hiển thị", { exact: true }).last().fill(label);
  await group.getByLabel("Đường dẫn", { exact: true }).last().fill("/contact?loai=dien-gia#contact-form");
  await save();
  await site.reload();
  await site.getByRole("contentinfo").getByRole("link", { name: label, exact: true }).click();
  await expect(site).toHaveURL(/\/contact\?loai=dien-gia#contact-form$/);
  await expect(site.locator('select[name="requestType"]')).toHaveValue(/Diễn giả/i);
  await group.getByRole("button", { name: /xóa liên kết/i }).last().click();
  await page.getByRole("tab", { name: "Thương hiệu", exact: true }).click();
  await color.fill(originalColor);
  await logo.fill(originalLogo);
  await save();
  await site.reload();
  await expect(site.getByRole("contentinfo").getByRole("link", { name: label, exact: true })).toHaveCount(0);
  await expect(site.locator('[style*="--primary:#315678"], [style*="--primary: #315678"]')).toHaveCount(0);
  await site.close();
});

test("đổi và xóa biểu tượng Trang chủ từ thư viện trong CMS", async ({ page, context }) => {
  const preview = await openSection(page, "home", "hero");
  const picker = page.getByRole("button", { name: "Chọn biểu tượng đầu trang", exact: true });
  const dialog = page.getByRole("dialog");
  const site = await context.newPage();
  await picker.click();
  await dialog.getByRole("textbox", { name: "Tìm biểu tượng" }).fill("ngoi sao");
  await dialog.getByRole("button", { name: "Ngôi sao", exact: true }).first().click();
  await expect(preview.locator(".lucide-star").first()).toBeVisible();
  await saveSection(page);
  await site.goto("/");
  await expect(site.getByRole("main").locator(".lucide-star").first()).toBeVisible();

  await picker.click();
  await dialog.getByRole("button", { name: "Dùng mặc định", exact: true }).click();
  await expect(preview.locator(".lucide-star")).toHaveCount(0);
  await saveSection(page);
  await site.reload();
  await expect(site.getByRole("main").getByRole("heading", { level: 1 }).locator("../..").locator(".lucide-star")).toHaveCount(0);
  await site.close();
});

test("xóa dự án mẫu đang được chọn hiển thị không đưa lại hồ sơ cũ", async ({ page, context }) => {
  const record = (await getCatalog(page)).projects.find(({ id }) => id === "her_1")!;
  const site = await context.newPage();
  await patchSection(page, "/api/projects/directory", { visibleIds: [record.id] });
  await site.goto("/projects");
  await expect(site.getByText(record.name, { exact: true }).first()).toBeVisible();
  await page.goto("/admin/data?tab=projects");
  await deleteRecord(page, record.name);
  await site.reload();
  await expect(site.getByText(record.name, { exact: true })).toHaveCount(0);
  expect((await site.goto(`/projects/${record.slug}`))?.status()).toBe(404);
  await patchSection(page, "/api/projects/directory", { visibleIds: null });
  await site.close();
});

﻿
test("CMS giữ nguyên bảng màu chủ động chọn trùng với bảng màu của phiên bản cũ", async ({ page, context }) => {
  await page.goto("/admin/settings");
  const labels = ["Màu chủ đạo", "Màu điểm nhấn", "Nền trang", "Nền thẻ", "Màu chữ"];
  const colors = ["#3921a4", "#6854c0", "#f9f8ff", "#ffffff", "#211943"];
  const fields = labels.map((label) => page.getByLabel(`Mã màu · ${label}`, { exact: true }));
  const original = await Promise.all(fields.map((field) => field.inputValue()));
  const site = await context.newPage();
  async function saveColors(values: string[]) {
    for (const [index, field] of fields.entries()) await field.fill(values[index]);
    await page.getByRole("button", { name: "Lưu cấu hình", exact: true }).click();
    await expect(page.getByText("Đã lưu thay đổi", { exact: true })).toBeVisible();
  }

  try {
    await saveColors(colors);
    await page.reload();
    await expect(fields[0]).toHaveValue(colors[0]);
    await site.goto("/login");
    await expect.poll(() => site.locator("body").evaluate((body) => getComputedStyle(body).getPropertyValue("--primary").trim())).toBe(colors[0]);
  } finally {
    await saveColors(original);
    await site.close();
  }
});


test("gửi yêu cầu ở trang Liên hệ và cập nhật trạng thái trong Hộp thư CMS", async ({ page, context }) => {
  const site = await context.newPage();
  const message = `Gửi từ trang Liên hệ - kiểm thử ${Date.now()}`;
  try {
    await site.goto("/contact?loai=dien-gia#contact-form");
    const form = site.locator("#contact-form");
    const requestType = await form.getByRole("combobox").inputValue();
    const requiredFields = form.locator('input[required]:not([type="email"])');
    await requiredFields.nth(0).fill("Người gửi kiểm thử");
    await requiredFields.nth(1).fill("Đơn vị kiểm thử REF");
    await requiredFields.nth(2).fill("0900000012");
    await form.locator('input[type="email"]').fill("sender-e2e@example.test");
    await form.locator("textarea").fill(message);
    await form.getByRole("checkbox").check();
    await form.getByRole("button", { name: "Gửi yêu cầu chính thức" }).click();
    await expect(site.getByText("Gửi Yêu Cầu Thành Công!", { exact: true })).toBeVisible();

    await page.goto("/admin/inbox");
    const entry = page.locator("article").filter({ hasText: message });
    await expect(entry.getByRole("heading", { name: requestType, exact: true })).toBeVisible();
    await entry.getByRole("button", { name: "Đánh dấu đã xử lý" }).click();
    await expect(entry.getByText("Đã xử lý", { exact: true })).toBeVisible();
    await page.reload();
    await expect(entry.getByText("Đã xử lý", { exact: true })).toBeVisible();
  } finally {
    await site.close();
  }
});

test("xem trước toàn trang với ảnh nền và nội dung chưa lưu", async ({ page, context }) => {
  await openSection(page, "projects", "hero");
  const site = await context.newPage();
  const title = "Dự án nháp kiểm thử REF";
  const image = "/images/partners/vtv.png";
  try {
    await page.getByLabel("Tiêu đề hiển thị").fill(title);
    await page.getByRole("textbox", { name: "Ảnh nền", exact: true }).fill(image);
    await page.getByRole("button", { name: "Toàn trang", exact: true }).click();
    const preview = page.frameLocator("#cms-section-preview iframe");
    await expect(preview.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(preview.getByRole("banner")).toBeVisible();
    await expect(preview.getByRole("contentinfo")).toBeVisible();
    await expect(preview.locator("main section img").first()).toHaveAttribute("src", /vtv\.png/);
    await site.goto("/projects");
    await expect(site.getByRole("heading", { name: title, exact: true })).toHaveCount(0);
  } finally {
    await site.close();
  }
});

test("Nhận diện giữ bản nháp khi hai tab lưu cấu hình cùng lúc", async ({ page, context }) => {
  const other = await context.newPage();
  const save = (target: Page) => target.getByRole("button", { name: "Lưu cấu hình", exact: true }).click();
  const slogan = (target: Page) => target.getByLabel("Khẩu hiệu", { exact: true });
  await page.goto("/admin/settings");
  await other.goto("/admin/settings");
  const original = await slogan(page).inputValue();
  try {
    await slogan(page).fill("Khẩu hiệu đã lưu trước");
    await save(page);
    await expect(page.getByText("Đã lưu thay đổi", { exact: true })).toBeVisible();
    await slogan(other).fill("Khẩu hiệu từ phiên lưu sau");
    await save(other);
    await expect(other.getByText(/Cấu hình đã được lưu ở phiên khác/)).toBeVisible();
    await expect(slogan(other)).toHaveValue("Khẩu hiệu từ phiên lưu sau");
    await page.reload();
    await expect(slogan(page)).toHaveValue("Khẩu hiệu đã lưu trước");
  } finally {
    await slogan(page).fill(original);
    await save(page);
    await expect(page.getByText("Đã lưu thay đổi", { exact: true })).toBeVisible();
    await other.close();
  }
});

test("lịch từng kỳ Diễn đàn đồng bộ với trang đang chọn và dữ liệu sự kiện", async ({ page, context }) => {
  const api = "/api/forum/hero";
  const original = (await (await page.request.get(api)).json()).data.props;
  const preview = await openSection(page, "forum", "hero");
  const site = await context.newPage();
  try {
    await page.getByRole("textbox", { name: "Năm của kỳ mới", exact: true }).fill("2030");
    await page.getByRole("button", { name: "Thêm kỳ diễn đàn", exact: true }).click();
    await page.getByLabel("Bắt đầu (giờ Việt Nam)", { exact: true }).fill("2030-11-19T08:30");
    await page.getByLabel("Kết thúc (giờ Việt Nam)", { exact: true }).fill("2030-11-19T17:00");
    await page.getByRole("textbox", { name: "Tên kỳ diễn đàn", exact: true }).fill("Kỳ Diễn đàn kiểm thử 2030");
    await page.getByRole("textbox", { name: "Tên địa điểm", exact: true }).fill("Trung tâm hội nghị kiểm thử");
    await page.getByRole("textbox", { name: "Tỉnh hoặc thành phố", exact: true }).fill("Đà Nẵng");
    await page.getByRole("textbox", { name: "Website đơn vị tổ chức", exact: true }).fill("https://example.test/ref");
    await page.getByRole("combobox", { name: "Kỳ hiển thị ở trang Diễn đàn" }).selectOption("2030");
    await expect(preview.getByRole("heading", { name: "Kỳ Diễn đàn kiểm thử 2030" })).toBeVisible();
    await saveSection(page);
    for (const path of ["/forum", "/forum/2030"]) {
      await site.goto(path);
      await expect(site.getByText(/Trung tâm hội nghị kiểm thử · Đà Nẵng/)).toBeVisible();
      const event = JSON.parse(await site.locator('script[type="application/ld+json"]').textContent() ?? "{}");
      expect(event).toMatchObject({
        startDate: "2030-11-19T08:30:00+07:00",
        endDate: "2030-11-19T17:00:00+07:00",
        location: { name: "Trung tâm hội nghị kiểm thử", address: { addressLocality: "Đà Nẵng" } },
        organizer: { url: "https://example.test/ref" },
      });
    }
    await site.goto("/forum/2026");
    await expect(site.getByRole("heading", { name: "Kỳ Diễn đàn kiểm thử 2030" })).toHaveCount(0);
  } finally {
    await patchSection(page, api, { activeForumYear: original.activeForumYear ?? 2026, forumCalendars: original.forumCalendars ?? {} });
    await site.close();
  }
});
