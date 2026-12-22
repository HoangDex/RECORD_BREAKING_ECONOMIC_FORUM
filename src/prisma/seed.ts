import { databaseSchema } from "../lib/prisma";
import { prisma, prismaService } from "./prisma.service";
import { INITIAL_HERITAGE_PROJECTS } from "../lib/mock-data";
import { DEFAULT_HEF_PAGES } from "../features/pages/data/default-pages.data";
import { sectionsToPageProps } from "../features/pages/types/page.types";
import { withNewsSlug } from "../features/news/services/news-slug";
import { MOCK_NEWS_ARTICLES } from "../features/news/data/news-fallback.data";

async function main() {
  console.log("🌱 Bắt đầu gieo mầm dữ liệu mẫu (Seeding Database)...");

  // 2. Tạo ProjectCategory (id Int tự tăng, chỉ gồm id và name) & Projects mẫu
  const projectCategoryMap = new Map<string, number>();
  let pcatCounter = 1;
  for (const proj of INITIAL_HERITAGE_PROJECTS) {
    if (!projectCategoryMap.has(proj.category)) {
      const catId = pcatCounter++;
      const projectCat = await prisma.projectCategory.upsert({
        where: { id: catId },
        update: { name: proj.category },
        create: {
          id: catId,
          name: proj.category,
        },
      });
      projectCategoryMap.set(proj.category, projectCat.id);
    }
  }

  for (const proj of INITIAL_HERITAGE_PROJECTS) {
    const slug =
      proj.slug ||
      proj.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-");

    const projectCatId = projectCategoryMap.get(proj.category) ?? 1;

    await prisma.project.upsert({
      where: { slug },
      update: {
        name: proj.name,
        location: proj.location,
        categoryId: projectCatId,
        status: proj.status,
        description: proj.description,
        highlights: proj.highlights,
        thumbnailUrl: proj.imageUrl,
        annualRevenue: proj.economicMetrics.annualRevenue,
        jobsCreated: proj.economicMetrics.jobsCreated,
        conservationFundShare: proj.economicMetrics.conservationFundShare,
      },
      create: {
        id: proj.id,
        name: proj.name,
        slug,
        location: proj.location,
        categoryId: projectCatId,
        status: proj.status,
        description: proj.description,
        highlights: proj.highlights,
        thumbnailUrl: proj.imageUrl,
        annualRevenue: proj.economicMetrics.annualRevenue,
        jobsCreated: proj.economicMetrics.jobsCreated,
        conservationFundShare: proj.economicMetrics.conservationFundShare,
      },
    });
  }
  console.log(
    `✅ Đã tạo ${INITIAL_HERITAGE_PROJECTS.length} dự án kinh tế di sản mẫu (model Project & ProjectCategory).`
  );

  // 3. Khởi tạo Danh mục Đối tác & Tổ chức (Organizations)
  const organizationsData = [
    {
      id: "p_1",
      name: "Bộ Văn hóa, Thể thao và Du lịch",
      shortName: "BVHTTDL",
      category: "STEERING" as const,
      logoUrl: "/images/partners/bvhttdl.png",
      websiteUrl: "https://bvhttdl.gov.vn",
    },
    {
      id: "p_2",
      name: "Ủy ban Quốc gia UNESCO Việt Nam",
      shortName: "UNESCO VN",
      category: "STEERING" as const,
      logoUrl: "/images/partners/unesco.png",
      websiteUrl: "https://unesco.org.vn",
    },
    {
      id: "p_3",
      name: "Hội Di sản Văn hóa Việt Nam",
      shortName: "VCHA",
      category: "HOSTING" as const,
      logoUrl: "/images/partners/vcha.png",
      websiteUrl: "https://hoidisan.vn",
    },
    {
      id: "p_4",
      name: "Ủy ban Nhân dân Thành phố Hà Nội",
      shortName: "UBND TP Hà Nội",
      category: "HOSTING" as const,
      logoUrl: "/images/partners/hanoi.png",
      websiteUrl: "https://hanoi.gov.vn",
    },
    {
      id: "p_5",
      name: "Đại học Quốc gia Hà Nội",
      shortName: "VNU",
      category: "HOSTING" as const,
      logoUrl: "/images/partners/vnu.png",
      websiteUrl: "https://vnu.edu.vn",
    },
    {
      id: "p_6",
      name: "Viện Nghiên cứu Kinh tế Di sản",
      shortName: "HEI",
      category: "ORGANIZING" as const,
      logoUrl: "/images/partners/hei.png",
      websiteUrl: "https://hef.vn",
    },
    {
      id: "p_7",
      name: "Trung tâm Bảo tồn Di sản Thăng Long - Hà Nội",
      shortName: "TL-HN",
      category: "ORGANIZING" as const,
      logoUrl: "/images/partners/thanglong.png",
      websiteUrl: "https://hoangthanhthanglong.vn",
    },
    {
      id: "p_8",
      name: "Trung tâm Bảo tồn Di tích Cố đô Huế",
      shortName: "HMCC",
      category: "ORGANIZING" as const,
      logoUrl: "/images/partners/hue.png",
      websiteUrl: "https://hueworldheritage.org.vn",
    },
    {
      id: "p_9",
      name: "Tập đoàn Sovico",
      shortName: "Sovico Group",
      category: "STRATEGIC" as const,
      logoUrl: "/images/partners/sovico.png",
      websiteUrl: "https://sovicogroup.com",
    },
    {
      id: "p_10",
      name: "Tập đoàn Vingroup",
      shortName: "Quỹ Thiện Tâm",
      category: "STRATEGIC" as const,
      logoUrl: "/images/partners/vingroup.png",
      websiteUrl: "https://vingroup.net",
    },
    {
      id: "p_11",
      name: "Ngân hàng TMCP Ngoại thương Việt Nam",
      shortName: "Vietcombank",
      category: "STRATEGIC" as const,
      logoUrl: "/images/partners/vietcombank.png",
      websiteUrl: "https://vietcombank.com.vn",
    },
    {
      id: "p_12",
      name: "Đài Truyền hình Việt Nam",
      shortName: "VTV",
      category: "MEDIA" as const,
      logoUrl: "/images/partners/vtv.png",
      websiteUrl: "https://vtv.vn",
    },
    {
      id: "p_13",
      name: "Báo Nhân Dân",
      shortName: "Báo Nhân Dân",
      category: "MEDIA" as const,
      logoUrl: "/images/partners/nhandan.png",
      websiteUrl: "https://nhandan.vn",
    },
  ];

  for (const org of organizationsData) {
    await prisma.organization.upsert({
      where: { id: org.id },
      update: {
        name: org.name,
        shortName: org.shortName,
        category: org.category,
        logoUrl: org.logoUrl,
        websiteUrl: org.websiteUrl,
      },
      create: org,
    });
  }
  console.log(`✅ Đã khởi tạo ${organizationsData.length} Tổ chức/Đối tác dùng chung.`);

  // 4. Khởi tạo Chuyên mục & Tin tức (News & Categories - Category chỉ có id Int tự tăng và name)
  const categories = ["Hoạt động Diễn đàn", "Nghiên cứu & Chính sách", "Kinh tế Di sản"];
  for (const [index, name] of categories.entries()) {
    const id = index + 1;
    await prisma.category.upsert({ where: { id }, update: {}, create: { id, name } });
  }

  for (const article of MOCK_NEWS_ARTICLES) {
    const existing = await prisma.news.findFirst({
      where: { OR: [{ id: article.id }, { slug: { in: [article.slug, article.legacySlug] } }] },
      select: { id: true },
    });
    if (existing) continue;
    await withNewsSlug(article.title, (slug) => prisma.news.create({
      data: {
        id: article.id,
        slug,
        title: article.title,
        excerpt: article.sapo,
        status: "PUBLISHED",
        categoryId: Number(article.categoryId),
        coverImageUrl: article.coverImage,
        authorName: article.author.name,
        authorTitle: article.author.title,
        readingTimeMinutes: article.readingMinutes,
        publishedAt: new Date(article.publishedAt),
        contentDetail: {
          create: {
            contentHtml: article.content,
            contentJson: (article.contentJson || {}) as object,
          },
        },
      },
    }));
  }
  console.log(`Đã khởi tạo ${MOCK_NEWS_ARTICLES.length} bài viết mẫu.`);

  // 5. Khởi tạo Khách mời / Diễn giả (Guests)
  const guestsData = [
    {
      id: 1,
      name: "GS.TS. Trần Quốc Vượng",
      title: "Chủ tịch Hội đồng Khoa học",
      organization: "Hội Di sản Văn hóa Việt Nam",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&h=300&q=80",
      quote: "Chuyên gia đầu ngành về khảo cổ học và kinh tế di sản với hơn 40 năm cống hiến.",
    },
    {
      id: 2,
      name: "TS. Nguyễn Thị Bích Liên",
      title: "Viện trưởng",
      organization: "Viện Nghiên cứu Kinh tế Di sản (HEI)",
      avatar:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&h=300&q=80",
      quote: "Chuyên gia tư vấn chính sách di sản cho UNESCO và các địa phương.",
    },
    {
      id: 3,
      name: "KTS. Lê Hoàng Phương",
      title: "Giám đốc Quy hoạch Di sản",
      organization: "Viện Quy hoạch Đô thị & Nông thôn Quốc gia",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&h=300&q=80",
      quote: "Chủ trì nhiều đồ án bảo tồn di tích đô thị và làng cổ tại Việt Nam.",
    },
  ];

  for (const guest of guestsData) {
    await prisma.guest.upsert({
      where: { id: guest.id },
      update: {
        name: guest.name,
        title: guest.title,
        organization: guest.organization,
        avatar: guest.avatar,
        quote: guest.quote,
      },
      create: guest,
    });
  }
  console.log(`✅ Đã khởi tạo ${guestsData.length} Diễn giả / Khách mời mẫu.`);

  // 6. Khởi tạo Giải Thưởng Quốc Gia
  await prisma.award.upsert({
    where: { year: 2026 },
    update: {
      name: "Giải Thưởng Phát Triển Bền Vững Chủ Động 2026",
      theme: "Kiến tạo giá trị – Phụng sự vị nhân sinh",
      nominationDeadline: new Date("2026-10-15T23:59:59.000Z"),
      isOpen: true,
      rulesUrl: "/awards/the-le-giai-thuong-2026.pdf",
    },
    create: {
      id: "award_2026",
      year: 2026,
      name: "Giải Thưởng Phát Triển Bền Vững Chủ Động 2026",
      theme: "Kiến tạo giá trị – Phụng sự vị nhân sinh",
      nominationDeadline: new Date("2026-10-15T23:59:59.000Z"),
      isOpen: true,
      rulesUrl: "/awards/the-le-giai-thuong-2026.pdf",
    },
  });
  console.log("✅ Đã khởi tạo Giải thưởng 2026.");

  // 7. Khởi tạo 7 Pages cốt lõi cùng toàn bộ Section Props JSON vào CSDL
  for (const p of DEFAULT_HEF_PAGES) {
    await prisma.page.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        id: p.id,
        slug: p.slug,
        name: p.name,
        props: sectionsToPageProps(p.sections) as object,
        title: p.title,
        description: p.description,
        seoProps: p.seoProps as object | undefined,
        sortOrder: p.order,
        isPublished: p.isPublished,
      },
    });
  }
  console.log(
    `✅ Đã khởi tạo ${DEFAULT_HEF_PAGES.length} Trang CMS với cấu trúc props (JSON chia theo từng section và mảng ids).`
  );

  // PostgreSQL does not advance sequences when seed rows use explicit IDs.
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT set_config('search_path', quote_ident(${databaseSchema}), true)`;
    await tx.$executeRaw`LOCK TABLE "categories", "guests", "project_categories" IN SHARE ROW EXCLUSIVE MODE`;
    await tx.$queryRaw`
      SELECT setval('categories_id_seq', GREATEST(last_value, (SELECT MAX(id) FROM "categories")))
      FROM "categories_id_seq"
    `;
    await tx.$queryRaw`
      SELECT setval('guests_id_seq', GREATEST(last_value, (SELECT MAX(id) FROM "guests")))
      FROM "guests_id_seq"
    `;
    await tx.$queryRaw`
      SELECT setval('project_categories_id_seq', GREATEST(last_value, (SELECT MAX(id) FROM "project_categories")))
      FROM "project_categories_id_seq"
    `;
  });
}

main()
  .catch((e) => {
    console.error("❌ Lỗi khi seed dữ liệu:", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prismaService.disconnect();
  });
