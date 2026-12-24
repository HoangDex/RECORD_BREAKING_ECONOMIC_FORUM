/**
 * LAYER 3: DATA ACCESS / REPOSITORY CHO MODULE HOME
 * Đọc `page.props` (7 sections: hero, pillars, event, showcase, news, partners, cta)
 * và giải tham chiếu mảng `ids: string[]` sang các bảng danh mục (HeritageProject, News, Organization, Award).
 */

import type {
  IHomeRepository,
  HomePageData,
  EventHighlight,
  FeaturedProject,
  NewsArticle,
  HomePartner,
} from "../types/home.types";
import { pageRepository } from "@/features/pages/repositories/page.repository";
import { masterDataRepository } from "@/features/pages/repositories/master-data.repository";
import type { PageEntity, UniversalSectionProps } from "@/features/pages/types/page.types";
import { selectVisibleItems } from "@/features/pages/data/visible-items";
import { MOCK_NEWS_ARTICLES } from "@/features/news/data/news-fallback.data";
import { formatDateTimeVN } from "@/lib/format-date";
import { fallbackHomePageData } from "../data/home-fallback.data";
import { homeAgendaHeading, homeAgendaSessions } from "../data/home-event-agenda";
import { forumService } from "@/features/forum/services/forum.service";
import { defaultForumYear } from "@/features/forum/data/forum-event-details";

const LATEST_NEWS_COUNT = 6;

function uniqueArticles(articles: NewsArticle[], excluded: NewsArticle[]): NewsArticle[] {
  const seen = new Set(excluded.map(({ slug }) => slug.trim().toLowerCase()));
  return articles.filter(({ slug }) => {
    const key = slug.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const fallbackNews = uniqueArticles(
  [
    ...fallbackHomePageData.latestNews,
    ...MOCK_NEWS_ARTICLES.map((article) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      category: article.categoryName,
      publishedAt: formatDateTimeVN(article.publishedAt),
      author: article.author.name,
      summary: article.sapo,
      thumbnailUrl: article.coverImage,
    })),
  ],
  fallbackHomePageData.featuredNews
);

const fallbackHome: HomePageData = {
  ...fallbackHomePageData,
  activeEvent: { ...fallbackHomePageData.activeEvent, sessions: [] },
  latestNews: fallbackNews.slice(0, LATEST_NEWS_COUNT),
};

export class HomeRepository implements IHomeRepository {
  private async resolvePartners(section?: UniversalSectionProps): Promise<HomePartner[]> {
    const groupIds = Array.isArray(section?.groups)
      ? section.groups.flatMap((group) => (Array.isArray(group?.ids) ? group.ids : []))
      : [];
    const manual = section?.visibleIds != null;
    const ids = section?.visibleIds ?? (groupIds.length > 0 ? groupIds : section?.ids ?? []);
    const organizations = !ids.length ? [] : manual
      ? selectVisibleItems(await masterDataRepository.getOrganizations(), section?.visibleIds, ({ id }) => [id])
      : await masterDataRepository.getOrganizationsByIds(ids);

    if (!section) return fallbackHomePageData.partners;

    return organizations.map((organization, index) => ({
      id: organization.id,
      name: organization.name,
      shortName: organization.shortName || organization.name,
      category: organization.category as HomePartner["category"],
      categoryLabel: organization.categoryLabel,
      logoUrl: organization.logoUrl,
      websiteUrl: organization.websiteUrl || "",
      order: index + 1,
    }));
  }

  async getPartners(selection?: UniversalSectionProps): Promise<HomePartner[]> {
    try {
      if (selection?.visibleIds != null) return await this.resolvePartners(selection);
      const page = await pageRepository.findBySlug("home");
      return await this.resolvePartners(page?.props?.partners);
    } catch (error) {
      console.warn("[HomeRepository] Fallback to in-memory partners:", error);
      return selection?.visibleIds != null ? [] : fallbackHomePageData.partners;
    }
  }

  async getHomePageData(override?: PageEntity): Promise<HomePageData> {
    try {
      const page = override ?? (await pageRepository.findBySlug("home"));
      if (!page?.props) {
        return fallbackHome;
      }

      const props = page.props;
      const heroSec = props.hero || {};
      const pillarsSec = props.pillars || {};
      const eventSec = props.event || {};
      const showcaseSec = props.showcase || {};
      const newsSec = props.news || {};
      const ctaSec = props.cta || {};

      // 1. Giải tham chiếu `ids` cho Dự án tiêu biểu (showcase.groups[1].ids hoặc showcase.ids)
      const showcaseGroups = Array.isArray(showcaseSec.groups) ? showcaseSec.groups : [];
      const awardGroup = showcaseGroups[0] || {};
      const projectGroup = showcaseGroups[1] || {};
      const projectIds = showcaseSec.visibleIds ??
        (Array.isArray(projectGroup.ids)
          ? projectGroup.ids
          : Array.isArray(showcaseSec.ids)
          ? showcaseSec.ids
          : []) as string[];

      // 2. Giải tham chiếu `ids` cho Tin tức (news.ids: phần tử đầu là tiêu điểm, các phần tử sau là bài mới)
      const newsIds = newsSec.visibleIds ?? newsSec.ids ?? [];
      const manualNews = newsSec.visibleIds != null;

      const [resolvedMasterProjects, newsFeed, partners, activeEvent] = await Promise.all([
        !projectIds.length ? Promise.resolve([]) : showcaseSec.visibleIds != null
          ? masterDataRepository.getProjects().then((items) => selectVisibleItems(items, showcaseSec.visibleIds, ({ id, slug }) => [id, slug]))
          : masterDataRepository.getProjectsByIds(projectIds),
        manualNews
          ? masterDataRepository.getNews().then((items) => ({
              items: selectVisibleItems(items.filter(({ status }) => status === "PUBLISHED"), newsSec.visibleIds, ({ id, slug, previousSlugs }) => [id, slug, ...(previousSlugs ?? [])]),
              isFallback: false,
            }))
          : masterDataRepository.getPublishedNewsFeed(newsIds, LATEST_NEWS_COUNT + 1),
        this.resolvePartners(props.partners),
        this.resolveActiveEvent(eventSec),
      ]);

      // Map Projects từ danh mục theo mảng `ids`
      const featuredProjects: FeaturedProject[] =
        showcaseSec.visibleIds != null || Array.isArray(projectGroup.ids) || Array.isArray(showcaseSec.ids)
          ? resolvedMasterProjects.map((p) => ({
              id: p.id,
              name: p.name,
              slug: p.slug,
              location: p.location,
              category: p.category,
              description:
                p.description ||
                "Mô hình bảo tồn di sản thích ứng gắn liền phát triển kinh tế và sinh kế cộng đồng bền vững.",
              thumbnailUrl:
                p.thumbnailUrl ||
                "https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=800&h=520&q=80",
              annualRevenue: p.annualRevenue || "Đang cập nhật",
              jobsCreated: p.jobsCreated || 0,
              conservationShare: p.conservationFundShare
                ? `${p.conservationFundShare} trích quỹ bảo tồn`
                : "15% doanh thu tái đầu tư",
            }))
          : fallbackHomePageData.featuredProjects;

      // Map News từ danh mục theo mảng `ids`
      const mappedNews: NewsArticle[] = newsFeed.items.map((n) => ({
        id: n.id,
        title: n.title,
        slug: n.slug,
        category: n.category?.name || n.categoryName,
        publishedAt: n.publishedAt || "02/11/2026",
        author: n.authorName || "Ban Biên Tập HEF",
        summary: n.excerpt,
        thumbnailUrl:
          n.coverImageUrl ||
          "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&h=500&q=80",
      }));

      const defaultFeatured = fallbackHome.featuredNews[0];
      const featured =
        (newsIds.length === 0 && mappedNews.find(({ slug }) => slug === defaultFeatured.slug)) ||
        mappedNews[0] ||
        (newsFeed.isFallback ? defaultFeatured : undefined);
      const featuredNews = featured ? [{ ...featured, isFeatured: true }] : [];
      const latestNews = uniqueArticles(
        newsFeed.isFallback ? [...mappedNews, ...fallbackNews] : mappedNews,
        featuredNews
      ).slice(0, Math.max(LATEST_NEWS_COUNT, mappedNews.length - 1));

      // Map Hero universal props -> HomePageData.hero
      const heroActions = Array.isArray(heroSec.actions) ? heroSec.actions : [];
      const heroStats = Array.isArray(heroSec.stats) ? heroSec.stats : [];
      const heroCards = Array.isArray(heroSec.cards) ? heroSec.cards : [];
      const firstHeroCard = heroCards[0];

      const parsedMetrics =
        Array.isArray(heroSec.stats)
          ? heroStats.map((st) => {
              const rawVal = String(st.value || "0");
              const numMatch = rawVal.match(/\d+/);
              const numericVal = numMatch ? Number(numMatch[0]) : 0;
              const hasLeadingZero = rawVal.startsWith("0") && rawVal.length > 1;
              const suffix = rawVal.includes("+") ? "+" : undefined;
              return {
                value: numericVal,
                prefix: hasLeadingZero ? "0" : undefined,
                suffix,
                label: st.label,
              };
            })
          : fallbackHomePageData.hero.metrics;

      // Map Pillars universal props -> HomePageData.quickIntro & pillars
      const pillarCards = Array.isArray(pillarsSec.cards) ? pillarsSec.cards : [];
      const resolvedPillars =
        Array.isArray(pillarsSec.cards)
          ? pillarCards.map((c, idx) => ({
              id: `pillar_${idx + 1}`,
              orderNumber: (c.badge || `0${idx + 1}`).replace(/[^0-9]/g, "") || `0${idx + 1}`,
              badge: c.badge,
              title: c.title ?? "",
              subtitle: c.subtitle ?? "",
              description: c.description ?? "",
              iconName: c.icon || "BookOpen",
              imageUrl: c.imageUrl,
              note: c.note,
              actionLabel: c.actionLabel,
              href: c.href,
            }))
          : fallbackHomePageData.pillars;

      // Map Award universal props (từ showcase.groups[0]) -> HomePageData.award
      const awardCards = Array.isArray(awardGroup.cards) ? awardGroup.cards : [];
      const awardActions = Array.isArray(awardGroup.actions) ? awardGroup.actions : [];

      // Map CTA universal props -> HomePageData.conversionCta
      const ctaCards = Array.isArray(ctaSec.cards) ? ctaSec.cards : [];

      return {
        hero: {
          ...fallbackHomePageData.hero,
          badgeIcon: heroSec.icon,
          badgeText: heroSec.badge || fallbackHomePageData.hero.badgeText,
          title: heroSec.subBadge || fallbackHomePageData.hero.title,
          vietnameseTitle: heroSec.title || fallbackHomePageData.hero.vietnameseTitle,
          slogan: heroSec.quote || heroSec.subtitle || fallbackHomePageData.hero.slogan,
          description: heroSec.description ?? fallbackHomePageData.hero.description,
          imageUrl:
            (heroSec.imageUrl ?? firstHeroCard?.imageUrl) || fallbackHomePageData.hero.imageUrl,
          imageAlt:
            firstHeroCard?.imageAlt || heroSec.imageAlt || fallbackHomePageData.hero.imageAlt,
          videoUrl: heroSec.videoUrl ?? fallbackHomePageData.hero.videoUrl,
          videoTitle: heroSec.videoTitle || fallbackHomePageData.hero.videoTitle,
          locationBadge: firstHeroCard?.title || fallbackHomePageData.hero.locationBadge,
          editionBadge: firstHeroCard?.subBadge || fallbackHomePageData.hero.editionBadge,
          primaryCta: heroActions[0]
            ? { label: heroActions[0].label, href: heroActions[0].href, icon: heroActions[0].icon }
            : Array.isArray(heroSec.actions) ? undefined : fallbackHomePageData.hero.primaryCta,
          secondaryCta: heroActions[1]
            ? { label: heroActions[1].label, href: heroActions[1].href, icon: heroActions[1].icon }
            : Array.isArray(heroSec.actions) ? undefined : fallbackHomePageData.hero.secondaryCta,
          metrics: parsedMetrics,
        },
        quickIntro: {
          badge: pillarsSec.badge ?? fallbackHomePageData.quickIntro.badge,
          title: pillarsSec.title ?? fallbackHomePageData.quickIntro.title,
          content: pillarsSec.description ?? fallbackHomePageData.quickIntro.content,
          subContent: pillarsSec.quote ?? fallbackHomePageData.quickIntro.subContent,
          pillarsBadge: pillarsSec.subBadge ?? fallbackHomePageData.quickIntro.pillarsBadge,
          pillarsSubtitle: pillarsSec.subtitle ?? fallbackHomePageData.quickIntro.pillarsSubtitle,
          actions: pillarsSec.actions ?? fallbackHomePageData.quickIntro.actions,
          introMediaType: pillarsSec.introMediaType,
          imageUrl: pillarsSec.imageUrl,
          videoUrl: pillarsSec.videoUrl,
        },
        pillars: resolvedPillars,
        activeEvent,
        award: {
          ...fallbackHomePageData.award,
          badge: awardGroup.badge || fallbackHomePageData.award.badge,
          awardName: awardGroup.title || fallbackHomePageData.award.awardName,
          subtitle: awardGroup.quote || fallbackHomePageData.award.subtitle,
          description: awardGroup.description || fallbackHomePageData.award.description,
          nominationDeadline:
            (awardGroup.subBadge || "").replace(/^Hạn đề cử:\s*/i, "") ||
            fallbackHomePageData.award.nominationDeadline,
          criteria:
            Array.isArray(awardGroup.cards)
              ? awardCards.map((c) => c.title || "").filter(Boolean)
              : fallbackHomePageData.award.criteria,
          nominationIcon: awardActions[0]?.icon,
          regulationsIcon: awardActions[1]?.icon,
          nominationUrl:
            awardActions[0]?.href || fallbackHomePageData.award.nominationUrl,
          regulationsUrl:
            awardActions[1]?.href || fallbackHomePageData.award.regulationsUrl,
        },
        featuredProjects,
        projectsIcon: projectGroup.actions?.[0]?.icon,
        newsIcon: newsSec.actions?.[0]?.icon,
        featuredNews,
        latestNews,
        partners,
        conversionCta: {
          newsletter: ctaSec.groups?.[0],
          title: ctaSec.title || fallbackHomePageData.conversionCta?.title || "",
          subtitle:
            ctaSec.description ||
            ctaSec.subtitle ||
            fallbackHomePageData.conversionCta?.subtitle ||
            "",
          cards:
            Array.isArray(ctaSec.cards)
              ? ctaCards.map((c) => ({
                  title: c.title || "",
                  description: c.description || "",
                  ctaText: c.actionLabel || "Tìm hiểu thêm",
                  ctaLink: c.href || "/contact",
                  icon: c.icon,
                }))
              : fallbackHomePageData.conversionCta?.cards || [],
        },
        lastUpdated: page.updatedAt || fallbackHomePageData.lastUpdated,
      };
    } catch (error) {
      console.warn("[HomeRepository] Fallback to in-memory home data:", error);
      return fallbackHome;
    }
  }

  private async resolveActiveEvent(eventSec: UniversalSectionProps = {}): Promise<EventHighlight> {
    const eventGroups = Array.isArray(eventSec.groups) ? eventSec.groups : [];
    const eventOverview = eventGroups[0] ?? {};
    const eventAgenda = eventGroups[1] ?? {};
    const forum = await pageRepository.findBySlug("forum");
    const edition = forum?.isPublished ? await forumService.getActiveEdition(forum.props) : null;
    const sessions = edition && forum?.props.sessions?.isVisible !== false
      ? homeAgendaSessions(edition.sessions, eventSec.homeSessionIdsByYear?.[edition.year])
      : [];
    const editionLabel = edition?.year === defaultForumYear ? forum?.props.hero?.badge : undefined;
    const eventStats = eventOverview.stats ?? [];

    return {
      ...fallbackHomePageData.activeEvent,
      id: String((eventSec.ids && eventSec.ids[0]) || fallbackHomePageData.activeEvent.id),
      edition: edition ? editionLabel || "Kỳ " + edition.year : eventSec.badge || fallbackHomePageData.activeEvent.edition,
      forumPublished: Boolean(edition),
      heading: eventSec.title || edition?.title || "Kỳ Diễn Đàn Nổi Bật",
      subHeading:
        eventSec.subtitle ||
        "Không gian hội tụ các nhà khoa học, nhà quản lý và doanh nghiệp",
      statusBadge: eventSec.subBadge || fallbackHomePageData.activeEvent.statusBadge,
      title: eventOverview.title || fallbackHomePageData.activeEvent.title,
      theme: edition?.theme || eventOverview.quote || fallbackHomePageData.activeEvent.theme,
      description:
        eventOverview.description || fallbackHomePageData.activeEvent.description,
      bannerUrl: eventOverview.imageUrl || fallbackHomePageData.activeEvent.bannerUrl,
      dates: edition?.datesText ?? eventStats[0]?.value ?? "",
      location: edition?.venueName ?? eventStats[1]?.value ?? "",
      scaleDescription: edition?.scaleDescription ?? eventStats[2]?.value,
      registrationDeadline:
        (eventStats[3]?.value || "").replace(/^Trước ngày\s*/i, "") ||
        fallbackHomePageData.activeEvent.registrationDeadline,
      registrationUrl:
        eventSec.actions?.[0]?.href || fallbackHomePageData.activeEvent.registrationUrl,
      sessions,
      agendaTitle: eventAgenda.title ?? homeAgendaHeading.title,
      agendaDescription: eventAgenda.subtitle ?? homeAgendaHeading.subtitle,
      registrationIcon: eventSec.actions?.[0]?.icon,
      forumIcon: eventSec.actions?.[1]?.icon,
    };
  }

  async getActiveEvent(page?: PageEntity): Promise<EventHighlight> {
    const home = page ?? await pageRepository.findBySlug("home");
    return this.resolveActiveEvent(home?.props.event);
  }

  async getFeaturedProjects(): Promise<FeaturedProject[]> {
    const data = await this.getHomePageData();
    return data.featuredProjects || fallbackHomePageData.featuredProjects;
  }

  async getNewsFeed(): Promise<{ featured: NewsArticle; latest: NewsArticle[] }> {
    const data = await this.getHomePageData();
    return {
      featured: data.featuredNews[0] || fallbackHomePageData.featuredNews[0],
      latest: data.latestNews || fallbackHomePageData.latestNews,
    };
  }
}

export const homeRepository = new HomeRepository();
