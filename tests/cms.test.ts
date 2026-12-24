import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { correctRecordForumSpelling, replaceLegacySiteName } from "../src/config/site";
import { HefIcon } from "../src/components/icons/hef-icon";
import {
  createCmsAccountSchema,
  updateCmsAccountSchema,
} from "../src/features/auth/schemas/cms-account.schema";
import { hashCmsPassword, verifyCmsPassword } from "../src/features/auth/services/password";
import {
  contactRequestHref,
  findContactRequestOption,
} from "../src/features/contact/data/contact-request-types";
import { forumEventDetailsSchema, getForumDates, emptyForumCalendar } from "../src/features/forum/data/forum-event-details";
import { buildForumProgram, updateLegacyForumSchedule } from "../src/features/forum/data/forum-program";
import { groupTimelineSessions, timelineClock, timelineDate } from "../src/features/forum/data/forum-timeline";
import { homeAgendaSessions } from "../src/features/home/data/home-event-agenda";
import { createForumSessionSchema } from "../src/features/forum/schemas/forum-session.schema";
import { mapAwardsPropsToPageData } from "../src/features/awards/data/awards-mapper";
import { ConversionCtaSection } from "../src/features/home/components/conversion-cta-section";
import { defaultHomeNewsletter } from "../src/features/home/data/home-newsletter";
import type { UniversalSectionProps } from "../src/features/pages/types/page.types";
import { newsSlugFromTitle } from "../src/features/news/data/news-slug";
import { newsEditorHtml, sanitizeNewsContent } from "../src/features/news/services/news-content";
import { selectVisibleItems } from "../src/features/pages/data/visible-items";
import { createNewsSchema } from "../src/features/pages/schemas/master-data.schema";
import { validateSectionPropsContract } from "../src/features/pages/schemas/contracts";
import { getVisibleLogoGroups, partnerLogoGroupsSchema } from "../src/features/partner-logos/partner-logo-groups";
import { defaultSiteSettings } from "../src/features/site-settings/data/default-site-settings";
import { getSiteAppearanceStyle } from "../src/features/site-settings/data/site-appearance-style";
import { siteSettingsSchema } from "../src/features/site-settings/schemas/site-settings.schema";

test("nhóm logo được tái sử dụng theo trang, bỏ qua logo đã xóa và luôn xuất hiện ở Trang chủ", () => {
  const reusable = { id: "partner-a", name: "Đối tác A", logoUrl: "/images/partners/vtv.png" };
  const groups = partnerLogoGroupsSchema.parse([
    { id: "organizers", title: "Ban tổ chức", pages: ["about", "home"], logoIds: ["partner-a"] },
    { id: "workshop", title: "Nhóm hội thảo", pages: ["forum", "contact"], logoIds: ["deleted", "partner-a", "partner-a"] },
    { id: "empty", title: "Chưa có logo", pages: ["forum"], logoIds: ["deleted"] },
  ]);
  assert.deepEqual(getVisibleLogoGroups(groups, [reusable], "home").map(({ id }) => id), ["organizers", "workshop"]);
  assert.deepEqual(getVisibleLogoGroups(groups, [reusable], "about").map(({ id }) => id), ["organizers"]);
  assert.deepEqual(getVisibleLogoGroups(groups, [reusable], "forum"), [
    { id: "workshop", title: "Nhóm hội thảo", logos: [reusable] },
  ]);
  assert.deepEqual(getVisibleLogoGroups(groups, [reusable], "contact"), getVisibleLogoGroups(groups, [reusable], "forum"));
  assert.deepEqual(getVisibleLogoGroups(groups, [reusable], "news"), []);
  assert.deepEqual(getVisibleLogoGroups([], [reusable], "home"), []);
  assert.equal(partnerLogoGroupsSchema.safeParse([groups[0], groups[0]]).success, false);
});

test("cấu hình website cũ nhận bộ nhận diện mặc định và giữ nguyên menu, logo, chân trang", () => {
  const { appearance, brand, ...other } = defaultSiteSettings;
  const legacy = {
    navigation: other.navigation,
    headerCta: other.headerCta,
    footer: other.footer,
    brand: { title: brand.title, subtitle: "Diễn đàn Kinh tế Kỉ lục", logoUrl: brand.logoUrl, slogan: brand.slogan },
  };
  const saved = siteSettingsSchema.parse(legacy);
  assert.deepEqual(saved, { ...legacy, appearance, brand: { ...brand, logoMode: "icon" }, ...other });
  assert.equal(correctRecordForumSpelling("DIỄN ĐÀN KINH TẾ KỈ LỤC"), "DIỄN ĐÀN KINH TẾ KỶ LỤC");
  assert.equal(correctRecordForumSpelling("Kinh Tế Kỉ Lục"), "Kinh Tế Kỷ Lục");
  assert.equal(replaceLegacySiteName("Diễn đàn Kinh tế Di sản"), "Diễn đàn Kinh tế Kỷ lục");
  assert.equal(correctRecordForumSpelling("Kỉ niệm ngày thành lập"), "Kỉ niệm ngày thành lập");
  const savedSerifFonts = siteSettingsSchema.parse({
    ...saved,
    appearance: { ...appearance, bodyFont: "georgia", headingFont: "playfair" },
  });
  assert.deepEqual(savedSerifFonts.appearance, { ...appearance, bodyFont: "georgia" });
  const style = Object.entries(
    getSiteAppearanceStyle({ ...appearance, primaryColor: "#203c78", headingFont: "arial" })
  );
  assert.ok(style.some(([key, value]) => key === "--primary" && value === "#203c78"));
  assert.ok(
    style.some(
      ([key, value]) => key === "--site-heading-font" && String(value).startsWith("Arial")
    )
  );
  assert.equal(
    siteSettingsSchema.safeParse({ ...saved, appearance: { ...appearance, primaryColor: "red" } })
      .success,
    false
  );
});

test("biểu tượng được lưu trong nội dung có thể đổi và dùng biểu tượng dự phòng", () => {
  const result = validateSectionPropsContract("home", "hero", { icon: "Star" }, true);
  assert.ok(result.success);
  assert.deepEqual(result.data, { icon: "Star" });
  assert.match(renderToStaticMarkup(createElement(HefIcon, { name: "Star" })), /lucide-star/);
  assert.match(
    renderToStaticMarkup(createElement(HefIcon, { name: "RemovedIcon", fallback: "Globe" })),
    /lucide-globe/
  );
});

test("danh sách tự động, bỏ chọn hết và lựa chọn theo thứ tự cho kết quả riêng", () => {
  const items = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const getKeys = ({ id }: { id: string }) => [id];
  assert.deepEqual(selectVisibleItems(items, null, getKeys), items);
  assert.deepEqual(selectVisibleItems(items, [], getKeys), []);
  assert.deepEqual(selectVisibleItems(items, ["c", "missing", "a", "c"], getKeys), [
    items[2],
    items[0],
  ]);
  assert.deepEqual(validateSectionPropsContract("news", "filter", { visibleIds: [] }, true).data, {
    visibleIds: [],
  });
});

test("bài viết cho phép lưu nháp, giữ Markdown và đọc HTML đã làm sạch", () => {
  const oldContent = "## Tiêu đề cũ\n\nNội dung **in đậm**";
  assert.equal(sanitizeNewsContent(oldContent), oldContent);
  assert.match(newsEditorHtml(oldContent), /<strong>in đậm<\/strong>/);
  const content = sanitizeNewsContent(
    '<h2>Tiêu đề</h2><img src="/images/sample.png" alt="Ảnh"><script>test</script>'
  );
  assert.match(content, /loading="lazy"/);
  assert.doesNotMatch(content, /script/);
  const videoUrl = "https://res.cloudinary.com/demo/video/upload/sample.mp4";
  const media = sanitizeNewsContent(`<video src="${videoUrl}" autoplay onplay="test()"></video><video src="javascript:test()"></video><video src="//example.org/video.mp4"></video>`);
  assert.match(media, /<video[^>]+sample\.mp4[^>]+controls[^>]+preload="metadata"/);
  assert.doesNotMatch(media, /autoplay|onplay|javascript|example\.org/);
  assert.equal(newsEditorHtml(media), media);
  const article = createNewsSchema.parse({
    title: "Tin kiểm thử",
    excerpt: "Tóm tắt bài viết",
    status: "DRAFT",
    content,
  });
  assert.equal(article.status, "DRAFT");
});

test("Trang chủ lấy đúng bốn phiên đầu đã sắp xếp, cùng kỳ và diễn giả với Diễn đàn", () => {
  const records = Array.from({ length: 8 }, (_, index) => ({
    id: String(index), title: "Tên " + index, subTitle: "", description: "", timeRange: "09:00",
    room: "Hội trường", date: "2026-12-10", speakerIds: index === 5 ? ["99"] : [],
    editionYear: index === 7 ? null : index === 6 ? 2027 : 2026, createdAt: "", updatedAt: "",
  }));
  const speaker = { id: "99", name: "An", slug: "an", title: "", organization: "", avatarUrl: "", bio: "", sessionTitle: "", topicSummary: "" };
  const section = {
    cards: [{ id: "5", title: "Phiên cũ" }],
    sessionDisplayByYear: { "2026": { order: ["5", "3", "3", "đã xóa", "1", "2", "0"], hidden: ["3"] } },
  };
  const { sessions } = buildForumProgram(section, [speaker], [], records);
  assert.deepEqual(sessions.map(({ id }) => id), ["5", "1", "2", "0", "4"]);
  const home = homeAgendaSessions(sessions);
  assert.deepEqual(home.map(({ order }) => order), [1, 2, 3, 4]);
  assert.deepEqual(home.map(({ id }) => id), ["5", "1", "2", "0"]);
  assert.equal(home[0].time, sessions[0].timeRange);
  assert.deepEqual(homeAgendaSessions([]), []);
  assert.deepEqual(homeAgendaSessions(sessions, []).map(({ id }) => id), []);
  assert.deepEqual(homeAgendaSessions(sessions, ["4", "1", "missing", "5", "2", "0"]).map(({ id }) => id), ["5", "1", "2", "0", "4"]);
  assert.equal(sessions[0].title, "Tên 5");
  assert.equal(sessions[0].speakers[0].name, "An");
  assert.deepEqual(buildForumProgram(section, [], [], records, null, 2027).sessions.map(({ id }) => id), ["6"]);
  assert.equal(buildForumProgram({ cards: [], visibleIds: [] }, [], [], records).sessions.length, 0);
  assert.deepEqual(buildForumProgram({ cards: [], visibleIds: ["4", "2"] }, [], [], records).sessions.map(({ id }) => id), ["4", "2"]);
});

test("lịch trình chọn đúng phiên, nhóm theo ngày và sắp theo giờ thực", () => {
  const sessions = [
    { id: "afternoon", date: "Ngày 09/11/2026", timeRange: "14:00 – 16:00" },
    { id: "later", date: "2026-12-01", timeRange: "08:00" },
    { id: "morning", date: "9/11/2026", timeRange: "8h30 - 10h" },
    { id: "unscheduled", date: "", timeRange: "" },
  ];
  assert.equal(timelineDate("31/11/2026"), "");
  assert.deepEqual(timelineClock("8h30 - 10h"), { start: "08:30", end: "10:00" });
  assert.deepEqual(groupTimelineSessions(sessions).map(({ date, sessions }) => [date, sessions.map(({ id }) => id)]), [
    ["2026-11-09", ["morning", "afternoon"]], ["2026-12-01", ["later"]], ["", ["unscheduled"]],
  ]);
  assert.deepEqual(groupTimelineSessions(sessions, ["afternoon", "morning", "absent"])[0].sessions.map(({ id }) => id), ["morning", "afternoon"]);
  assert.deepEqual(groupTimelineSessions(sessions, []), []);
});

test("đổi giờ trong lịch trình cập nhật đúng phiên cũ và giữ nội dung khác", () => {
  const section = { cards: [{ title: "Phiên thử", subBadge: "Phòng A", note: "Chủ tọa", ids: ["99"] }] };
  const patch = updateLegacyForumSchedule(section, "session-1", "21/11/2026", "15:15 – 16:20");
  assert.deepEqual(patch?.cards?.[0], { ...section.cards[0], subtitle: "15:15 – 16:20 | Ngày 21/11/2026" });
  const { sessions } = buildForumProgram({ ...section, ...patch }, [], []);
  assert.equal(sessions[0].date, "21/11/2026");
  assert.equal(sessions[0].timeRange, "15:15 – 16:20");
  assert.equal(sessions[0].room, "Phòng A");
  assert.equal(updateLegacyForumSchedule(section, "absent", "21/11/2026", "15:15"), null);
});

test("phiên diễn đàn lưu được khi chưa gắn kỳ hoặc diễn giả", () => {
  assert.ok(
    createForumSessionSchema.safeParse({
      title: "Phiên chờ phân công",
      editionYear: "",
      speakerIds: [],
    }).success
  );
  assert.equal(
    createForumSessionSchema.safeParse({ title: "Phiên sai dữ liệu", speakerIds: ["profile-1"] })
      .success,
    false
  );
});

test("đọc đúng đề cử đã lưu với thứ tự của khối, kể cả khi xóa hết hồ sơ", () => {
  const nominee = {
    title: "Nhóm kiểm thử",
    description: "Mô tả đã lưu",
    subtitle: "Hạng mục kiểm thử",
    badge: "Tập thể",
    imageUrl: "",
  };
  const section = { title: "Danh sách đề cử", order: 6, isVisible: true };
  assert.deepEqual(
    mapAwardsPropsToPageData({ nominees: { ...section, cards: [nominee] } }).nominees?.cards,
    [nominee]
  );
  assert.deepEqual(
    mapAwardsPropsToPageData({ nominees: { ...section, cards: [] } }).nominees?.cards,
    []
  );
});

test("khối tham gia giữ danh sách trống sau khi xóa hết ô nội dung", () => {
  const markup = renderToStaticMarkup(createElement(ConversionCtaSection, {
    cta: { title: "Tham gia", subtitle: "Nội dung đã lưu", cards: [] },
  }));
  assert.match(markup, /Nội dung đã lưu/);
  assert.doesNotMatch(markup, /Tuyến 0[1-3]/);
  assert.ok(markup.includes(defaultHomeNewsletter.title));
});

test("khối bản tin hiển thị các trường văn bản đã lưu trong CMS", () => {
  const result = validateSectionPropsContract("home", "cta", {
    groups: [{
      badge: "Bản tin thử",
      title: "Tiêu đề thử",
      description: "Mô tả thử",
      note: "Email thử",
      actions: [{ label: "Nút thử", href: "/contact#newsletter" }],
    }],
  });
  assert.equal(result.success, true);
  const props = result.data as UniversalSectionProps;
  const markup = renderToStaticMarkup(createElement(ConversionCtaSection, {
    cta: { newsletter: props.groups?.[0] },
  }));
  assert.match(markup, /Bản tin thử/);
  assert.match(markup, /Tiêu đề thử/);
  assert.match(markup, /Mô tả thử/);
  assert.match(markup, /placeholder="Email thử"/);
  assert.match(markup, /Nút thử/);
  assert.ok(!markup.includes(defaultHomeNewsletter.title));
});

test("tài khoản phân biệt Admin và Manager, xác nhận mật khẩu trước khi lưu", async () => {
  const password = "Test-only-password-2026!";
  const input = {
    name: "Quản lý mẫu",
    email: "  Manager@EXAMPLE.TEST  ",
    role: "MANAGER",
    password,
    confirmPassword: password,
  };
  assert.equal(createCmsAccountSchema.parse(input).email, "manager@example.test");
  assert.ok(createCmsAccountSchema.safeParse({ ...input, role: "ADMIN" }).success);
  assert.equal(createCmsAccountSchema.safeParse({ ...input, role: "EDITOR" }).success, false);
  assert.equal(
    createCmsAccountSchema.safeParse({ ...input, confirmPassword: "other password" }).success,
    false
  );
  assert.ok(
    updateCmsAccountSchema.safeParse({
      ...input,
      password: "",
      confirmPassword: "",
      enabled: false,
      updatedAt: "2026-12-01T01:00:00.000Z",
    }).success
  );
  const hash = await hashCmsPassword(password);
  assert.notEqual(hash, password);
  assert.equal(await verifyCmsPassword(password, hash), true);
  assert.equal(await verifyCmsPassword("different password", hash), false);
});

test("liên kết Tham gia chuyển đúng loại yêu cầu trong form", () => {
  assert.equal(contactRequestHref("dien-gia"), "/contact?loai=dien-gia#contact-form");
  const option = "Đăng ký Diễn giả & Gửi Tham luận";
  assert.equal(findContactRequestOption([option, "Liên hệ khác"], "dien-gia"), option);
});

test("ngày giờ Diễn đàn theo giờ Việt Nam và chặn lịch kết thúc trước lúc bắt đầu", () => {
  const calendar = forumEventDetailsSchema.parse({
    ...emptyForumCalendar,
    startsAt: "2030-11-19T08:30",
    endsAt: "2030-11-19T17:00",
  });
  const dates = getForumDates(calendar);
  assert.equal(dates.startDateIso, "2030-11-19T08:30:00+07:00");
  assert.equal(dates.endDateIso, "2030-11-19T17:00:00+07:00");
  assert.match(dates.datesText, /08:30/);
  assert.equal(forumEventDetailsSchema.safeParse({ ...calendar, endsAt: "2030-11-19T08:00" }).success, false);
  assert.equal(forumEventDetailsSchema.safeParse({ ...calendar, startsAt: "2030-02-30T08:30" }).success, false);
});

test("font thương hiệu yêu cầu tệp WOFF2 và có tên riêng trong bản xem trước", () => {
  const input = { ...defaultSiteSettings, appearance: { ...defaultSiteSettings.appearance, headingFont: "custom" } };
  assert.equal(siteSettingsSchema.safeParse(input).success, false);
  const settings = siteSettingsSchema.parse({ ...input, appearance: { ...input.appearance, customFontUrl: "/brand.woff2" } });
  assert.match(String(Object.entries(getSiteAppearanceStyle(settings.appearance)).find(([key]) => key === "--site-heading-font")?.[1]), /REF Custom/);
  assert.match(String(Object.entries(getSiteAppearanceStyle(settings.appearance, true)).find(([key]) => key === "--site-heading-font")?.[1]), /REF Custom Preview/);
});


test("slug tin tức lấy từ tiêu đề tiếng Việt và thêm hậu tố khi trùng", () => {
  assert.equal(newsSlugFromTitle("Đổi mới & Bảo tồn di sản!"), "doi-moi-bao-ton-di-san");
  assert.equal(newsSlugFromTitle("Đổi mới & Bảo tồn di sản!", 2), "doi-moi-bao-ton-di-san-2");
  assert.equal(newsSlugFromTitle("..."), "bai-viet");
  assert.match(newsSlugFromTitle("Tin ".repeat(100), 5), /^[a-z0-9]+(?:-[a-z0-9]+)*-5$/);
  assert.ok(newsSlugFromTitle("Tin ".repeat(100), 5).length <= 255);
});
