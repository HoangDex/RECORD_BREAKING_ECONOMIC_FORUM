/**
 * LAYER 1: DOMAIN TYPES & ENTITIES CHO MODULE TRANG CHỦ (HOME PAGE)
 * Định vị điểm vào chính, kỳ diễn đàn đang diễn ra và ba tuyến chuyển đổi: tham dự, đề cử, hợp tác
 */

import type { ActionItem, GroupItem } from "@/features/pages/types/page.types";
import type { IntroMediaType } from "../data/intro-media";

export interface HomeHeroMetric {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
}

export interface HomeHero {
  title: string;
  vietnameseTitle: string;
  slogan: string;
  description: string;
  badgeIcon?: string;
  primaryCta?: {
    icon?: string;
    label: string;
    href: string;
  };
  secondaryCta?: {
    icon?: string;
    label: string;
    href: string;
  };
  imageUrl: string;
  imageAlt: string;
  badgeText: string;
  videoUrl?: string;
  videoTitle?: string;
  locationBadge?: string;
  editionBadge?: string;
  metrics?: HomeHeroMetric[];
}

export interface QuickIntro {
  introMediaType?: IntroMediaType;
  imageUrl?: string;
  videoUrl?: string;
  title: string;
  badge: string;
  content: string;
  subContent: string;
  pillarsBadge: string;
  pillarsSubtitle: string;
  actions: ActionItem[];
}

export interface Pillar {
  id: string;
  orderNumber: string;
  badge?: string;
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
  imageUrl?: string;
  note?: string;
  actionLabel?: string;
  href?: string;
}

export interface EventSpeaker {
  id: string;
  name: string;
  degree?: string;
  title: string;
  organization: string;
  avatarUrl: string;
  bio?: string;
  sessionTitle?: string;
  topicSummary?: string;
  slug?: string;
}

export interface EventSession {
  id: string;
  order?: number;
  time: string;
  date?: string;
  title: string;
  subTitle?: string;
  description?: string;
  room?: string;
  chairperson?: string;
  imageUrl?: string;
  speakers?: EventSpeaker[];
}

export interface EventHighlight {
  id: string;
  edition: string; // "Kỳ Diễn đàn 2026"
  statusBadge: string; // "ĐANG MỞ ĐĂNG KÝ"
  heading?: string;
  subHeading?: string;
  title: string;
  theme: string;
  dates: string; // "15 – 17 tháng 11 năm 2026"
  location: string; // "Trung tâm Hội nghị Quốc tế & Hoàng thành Thăng Long, Hà Nội"
  description: string;
  bannerUrl: string;
  sessions: EventSession[];
  agendaTitle?: string;
  agendaDescription?: string;
  forumPublished?: boolean;
  scaleDescription?: string;
  attendeesExpected: number;
  registrationDeadline: string;
  registrationUrl: string;
  registrationIcon?: string;
  forumIcon?: string;
}

export interface AwardShowcase {
  badge: string;
  awardName: string;
  subtitle: string;
  description: string;
  criteria: string[];
  nominationDeadline: string;
  regulationsUrl: string;
  nominationUrl: string;
  nominationIcon?: string;
  regulationsIcon?: string;
  bannerUrl: string;
}

export interface FeaturedProject {
  id: string;
  name: string;
  slug: string;
  location: string;
  category: string;
  description: string;
  thumbnailUrl: string;
  annualRevenue: string;
  jobsCreated: number;
  conservationShare: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  category: string;
  publishedAt: string;
  author: string;
  summary: string;
  thumbnailUrl: string;
  isFeatured?: boolean;
}

export interface HomePartner {
  id: string;
  name: string;
  shortName?: string;
  category: "STEERING" | "HOSTING" | "ORGANIZING" | "COMPANION" | "STRATEGIC" | "MEDIA";
  categoryLabel: string;
  logoUrl: string;
  websiteUrl: string;
  order: number;
}

export interface HomeConversionCtaCard {
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  icon?: string;
}

export interface HomeConversionCta {
  title?: string;
  subtitle?: string;
  cards?: HomeConversionCtaCard[];
  newsletter?: GroupItem;
}

export interface HomePageData {
  hero: HomeHero;
  quickIntro: QuickIntro;
  pillars: Pillar[];
  activeEvent: EventHighlight;
  award: AwardShowcase;
  featuredProjects: FeaturedProject[];
  projectsIcon?: string;
  newsIcon?: string;
  featuredNews: NewsArticle[];
  latestNews: NewsArticle[];
  partners: HomePartner[];
  conversionCta?: HomeConversionCta;
  lastUpdated: string;
}

export interface IHomeRepository {
  getHomePageData(): Promise<HomePageData>;
  getPartners(): Promise<HomePartner[]>;
  getActiveEvent(): Promise<EventHighlight>;
  getFeaturedProjects(): Promise<FeaturedProject[]>;
  getNewsFeed(): Promise<{ featured: NewsArticle; latest: NewsArticle[] }>;
}

export interface IHomeService {
  getHomePageData(): Promise<HomePageData>;
  getPartners(): Promise<HomePartner[]>;
  subscribeNewsletter(
    email: string,
    fullName?: string
  ): Promise<{ success: boolean; message: string }>;
}
