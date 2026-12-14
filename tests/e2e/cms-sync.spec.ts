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
  await page.goto(`/admin/pages/${slug}`);
  await page.getByLabel("Vị trí trên trang").selectOption(section);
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
        await page.route("**/api/home/hero", async (route) => {
          if (route.request().method() === "PATCH") await pendingSave.promise;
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

test("ẩn thành viên Hội đồng ở bản xem trước và cả hai trang công khai", async ({ page, context }) => {
  const person = (await getCatalog(page)).speakers.find(({ id }) => id === "1")!;
  const preview = await openSection(page, "about", "council");
  const publicPage = await context.newPage();
  try {
    await expect(preview.getByText(person.name, { exact: true }).first()).toBeVisible();
    await page.getByRole("checkbox", { name: "Tự chọn mục hiển thị" }).check();
    await page.getByRole("checkbox", { name: new RegExp(person.name.replaceAll(".", "\\.")) }).uncheck();
    await expect(preview.getByText(person.name, { exact: true })).toHaveCount(0);
    await saveSection(page);
    for (const path of ["/about", "/about/council"]) {
      await publicPage.goto(path);
      await expect(publicPage.locator("#council").getByText(person.name, { exact: true })).toHaveCount(0);
    }
  } finally {
    await patchSection(page, "/api/about/council", { visibleIds: null });
    await publicPage.close();
  }
});

for (const { slug, path } of pages.filter(({ slug }) => ["contact", "forum"].includes(slug))) {
  test(`${slug} thêm, sửa và xóa câu hỏi trong CMS`, async ({ page, context }) => {
    const preview = await openSection(page, slug, "faq");
    const publicPage = await context.newPage();
    const title = `Câu hỏi kiểm thử ${slug}`;
    const answer = "Nội dung trả lời đã chỉnh sửa";
    const added = page.locator("details").filter({ hasText: "Tiêu đề thẻ mới" });
    const cards = page.getByRole("button", { name: "Thêm ô nội dung", exact: true });
    await cards.click();
    await added.locator("summary").click();
    await added.locator("textarea").fill(answer);
    await added.getByLabel("Tiêu đề", { exact: true }).fill(title);
    const question = { name: title, exact: false };
    const role = slug === "forum" ? "button" : "heading";
    await expect(preview.getByRole(role, question)).toBeVisible();
    await saveSection(page);
    await publicPage.goto(path);
    if (slug === "forum") await publicPage.getByRole(role, question).click();
    await expect(publicPage.getByText(answer, { exact: true })).toBeVisible();

    const saved = page.locator("details").filter({ hasText: title });
    const remove = saved.getByRole("button", { name: "Xóa ô nội dung", exact: true });
    if (!(await remove.isVisible())) await saved.locator("summary").click();
    await remove.click();
    await saveSection(page);
    await publicPage.reload();
    await expect(publicPage.getByRole(role, question)).toHaveCount(0);
    await publicPage.close();
  });
}

test("thêm và xóa mốc lịch trình Diễn đàn trong bản xem trước và trên web", async ({ page, context }) => {
  const preview = await openSection(page, "forum", "timeline");
  const title = "Hoạt động lịch trình kiểm thử";
  const add = page.getByRole("button", { name: "Thêm hoạt động", exact: true }).first();
  const group = add.locator("..");
  await add.click();
  await group.getByRole("textbox", { name: "Hoạt động", exact: true }).last().fill(title);
  await group.getByRole("textbox", { name: "Giờ diễn ra", exact: true }).last().fill("16:00 - 16:30");
  await expect(preview.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await saveSection(page);
  const site = await context.newPage();
  await site.goto("/forum/2026");
  await expect(site.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await group.getByRole("button", { name: "Xóa hoạt động", exact: true }).last().click();
  await saveSection(page);
  await site.reload();
  await expect(site.getByRole("heading", { name: title, exact: true })).toHaveCount(0);
  await site.close();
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
  const parentArticle = (await getCatalog(page)).news.find(({ status }) => status === "PUBLISHED")!;
  const slug = `${parentArticle.slug}-kiem-thu-cms`;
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
  await field(articleForm, "slug").fill(slug);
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
  await saveNewsRecord(page, articleForm);
  expect((await site.goto(`/news/${slug}`))?.status()).toBe(404);

  articleForm = await editNewsRecord(page, title);
  await page.reload();
  await field(articleForm, "title").fill(updated);
  await field(articleForm, "status").selectOption("PUBLISHED");
  editor = articleForm.getByLabel("Soạn nội dung bài viết", { exact: true });
  await expect(editor.getByAltText("Ảnh minh họa")).toBeVisible();
  await expect(editor.locator("video")).toHaveAttribute("src", videoUrl);
  await editor.press("Control+Home");
  await page.keyboard.insertText("Cập nhật từ Jodit. ");
  await saveNewsRecord(page, articleForm);
  await site.reload();
  await expect(site.getByRole("heading", { name: updated, exact: true })).toBeVisible();
  await expect(site.getByText(/Cập nhật từ Jodit\./)).toBeVisible();
  await expect(site.getByAltText("Ảnh minh họa")).toHaveAttribute("src", imageUrl);
  await expect(site.locator(`video[src="${videoUrl}"]`)).toHaveJSProperty("controls", true);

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
  await expect(sessionButton).toContainText("Chưa có diễn giả");

  dialog = await editRecord(page, updatedSession);
  await dialog.getByRole("checkbox", { name: speaker }).check();
  await saveRecord(dialog);
  await page.goto("/admin/data?tab=speakers");
  dialog = await editRecord(page, speaker);
  await field(dialog, "name").fill(updatedSpeaker);
  await saveRecord(dialog);

  await site.goto("/forum/2026");
  await site.locator("#dien-gia").getByRole("link", { name: new RegExp(updatedSession) }).click();
  await expect(sessionButton).toHaveAttribute("aria-expanded", "true");
  const sessionDetails = site.locator(`[id="${await sessionButton.getAttribute("aria-controls")}"]`);
  await expect(sessionDetails.getByText(updatedSpeaker, { exact: true })).toBeVisible();
  await deleteRecord(page, updatedSpeaker);
  await site.reload();
  await expect(sessionDetails.getByText(/Phiên này chưa có diễn giả/)).toBeVisible();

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
  const brandSubtitle = await page.getByLabel("Tên phụ", { exact: true }).inputValue();
  const originalLogo = await logo.inputValue();
  const originalMode = await logoMode.inputValue();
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
    const preview = page.getByRole("complementary", { name: "Xem trước nhận diện" });
    await expect(preview.getByRole("img", { name: brandSubtitle, exact: true })).toBeVisible();

    await metadataTab.click();
    await globalTitle.fill("Diễn đàn Kinh tế Kỉ lục kiểm thử");
    await globalDescription.fill("Mô tả chia sẻ mặc định kiểm thử.");
    await globalImage.fill(setupImage);
    await saveSiteSettings();

    await site.goto("/");
    const banner = site.getByRole("banner");
    await expect(banner.getByRole("img", { name: brandSubtitle, exact: true })).toBeVisible();
    await expect(banner.getByText(brandTitle, { exact: true })).toHaveCount(0);
    await expect(site.getByRole("contentinfo").getByRole("img", { name: brandSubtitle, exact: true })).toBeVisible();
    await expect(site).toHaveTitle(/Diễn đàn Kinh tế Kỷ lục kiểm thử/);
    await expect(site.locator('meta[name="description"]')).toHaveAttribute("content", "Mô tả chia sẻ mặc định kiểm thử.");
    await expect(site.locator('meta[property="og:image"]')).toHaveAttribute("content", setupImage);

    await brandTab.click();
    await logoMode.selectOption("icon");
    await saveSiteSettings();
    await site.reload();
    await expect(banner.getByText(brandTitle, { exact: true })).toBeVisible();
    await expect(banner.locator('img[src="/images/partners/vtv.svg"]')).toHaveAttribute("alt", "");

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
    await logo.fill(originalLogo);
    await metadataTab.click();
    await globalTitle.fill(originalMeta[0]);
    await globalDescription.fill(originalMeta[1]);
    await globalImage.fill(originalMeta[2]);
    await saveSiteSettings();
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
