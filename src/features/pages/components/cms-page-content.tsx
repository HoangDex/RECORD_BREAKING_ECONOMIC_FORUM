import Image from "next/image";
import Link from "@/components/ui/app-link";
import type { ReactNode } from "react";
import { AboutPageView } from "@/features/about/components/about-page-view";
import { AwardsPageView } from "@/features/awards/components/awards-page-view";
import { ContactPageView } from "@/features/contact/components/contact-page-view";
import { selectHomeSessions } from "@/features/home/data/home-event-agenda";
import { resolveActiveForumYear } from "@/features/forum/data/forum-event-details";
import { pageRepository } from "../repositories/page.repository";
import { getPublicPage } from "../services/public-page.service";
import { ForumPageView } from "@/features/forum/components/forum-page-view";
import type { ForumEdition } from "@/features/forum/types/forum-edition.types";
import { ProjectsHero } from "@/features/heritage/components/projects-hero";
import { ProjectsDirectoryView } from "@/features/heritage/components/projects-directory-view";
import { HomePageView } from "@/features/home/components/home-page-view";
import { EventHighlightSection } from "@/features/home/components/event-highlight-section";
import { TranslatedText } from "@/features/i18n/client";
import { NewsPageView } from "@/features/news/components/news-page-view";
import { LogoGroupsSection } from "@/features/partner-logos/logo-groups-section";
import { getVisibleLogoGroups } from "@/features/partner-logos/partner-logo-groups";
import { getPartnerLogoSettings } from "@/features/partner-logos/partner-logos.service";
import { brandLogoUrlSchema, publicLinkSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { selectVisibleItems } from "../data/visible-items";
import type { PageEntity } from "../types/page.types";
import { PublicPageSections } from "./public-page-sections";
import {
  publicPageData,
  readAboutContent,
  readAwardContent,
  readContactContent,
  readForumContent,
  readHomeContent,
  readHomeEvent,
  readNewsContent,
  readProjectList,
} from "../services/public-page-data.service";

type CmsPageContentProps = { page: PageEntity; previewSection?: string; previewPage?: boolean; forumEdition?: ForumEdition };

export function CmsPageContent({ page, previewSection, previewPage, forumEdition }: CmsPageContentProps) {
  const hasLogoSection = ["home", "about", "forum"].includes(page.slug);
  const partnerLogos = !previewSection || (previewSection === "partners" && hasLogoSection)
    ? <PublicPartnerLogos pageSlug={page.slug} preview={Boolean(previewSection || previewPage)} />
    : null;

  const content = <CmsPageView page={page} previewSection={previewSection} previewPage={previewPage} forumEdition={forumEdition} partnerLogos={hasLogoSection ? partnerLogos : null} />;
  if (hasLogoSection || previewSection) return content;
  return <>{content}{partnerLogos}</>;
}

async function PublicPartnerLogos({ pageSlug, preview }: { pageSlug: string; preview: boolean }) {
  const { groups, logos } = await (preview ? getPartnerLogoSettings() : publicPageData.logos());
  return <LogoGroupsSection groups={getVisibleLogoGroups(groups, logos, pageSlug)} anchor={pageSlug === "about" ? "partners" : "doi-tac"} />;
}

async function CmsPageView({ page, previewSection, previewPage, forumEdition, partnerLogos }: CmsPageContentProps & { partnerLogos: ReactNode }) {
  const preview = Boolean(previewSection || previewPage);
  const sectionProps = {
    sections: page.sections.map((section) => section.id === "partners" && partnerLogos ? { ...section, isVisible: true } : section),
    previewSection,
  };

  switch (page.slug) {
    case "home": {
      if (previewSection === "event") {
        const event = await readHomeEvent(page);
        return <PublicPageSections {...sectionProps} blocks={{ event: <EventHighlightSection event={event} /> }} />;
      }
      const awardVisibleIds = page.props.showcase?.awardVisibleIds;
      const [initialData, awards] = await Promise.all([
        (preview ? readHomeContent : publicPageData.home)(page),
        (preview ? readAwardContent : publicPageData.awards)(awardVisibleIds == null ? undefined : { categories: { visibleIds: awardVisibleIds } }),
      ]);
      return <HomePageView {...sectionProps} initialData={initialData} awardCategories={awards.categories} partnerLogos={partnerLogos} />;
    }
    case "about": {
      return <AboutPageView {...sectionProps} banner={page.props.banner} vision={page.props.vision} councilTitle={page.props.council?.title} initialData={await (preview ? readAboutContent : publicPageData.about)(page.props)} partnerLogos={partnerLogos} />;
    }
    case "forum": {
      const findPage = preview ? pageRepository.findBySlug.bind(pageRepository) : getPublicPage;
      const [edition, contact, home] = await Promise.all([
        forumEdition ?? (preview ? readForumContent : publicPageData.forum)(page.props),
        !previewSection || previewSection === "faq" ? findPage("contact") : null,
        !previewSection || previewSection === "sessions" ? findPage("home") : null,
      ]);
      const sharedFaqs = contact?.isPublished
        ? (await (preview ? readContactContent : publicPageData.contact)(contact.props)).faqs
        : [];
      const homeSessionIds = home?.isPublished && home.props.event?.isVisible !== false &&
        edition.year === resolveActiveForumYear(page.props.hero?.activeForumYear, page.props.hero?.forumCalendars)
        ? selectHomeSessions(edition.sessions, home.props.event?.homeSessionIdsByYear?.[edition.year]).map(({ id }) => id)
        : [];
      return <ForumPageView {...sectionProps} edition={edition} partnerLogos={partnerLogos} content={page.props}
        sharedFaqs={sharedFaqs} homeSessionIds={homeSessionIds} />;
    }
    case "awards":
      return <AwardsPageView {...sectionProps} heroImage={page.props.hero?.imageUrl} data={await (preview ? readAwardContent : publicPageData.awards)(page.props)} />;
    case "news":
      return <NewsPageView {...sectionProps} heroImage={page.props.hero?.imageUrl} data={await (preview ? readNewsContent : publicPageData.news)(page.props)} />;
    case "contact":
      return <ContactPageView {...sectionProps} heroImage={page.props.hero?.imageUrl} data={await (preview ? readContactContent : publicPageData.contact)(page.props)} />;
    case "projects": {
      const projects = await (preview ? readProjectList : publicPageData.projects)();
      const visibleIds = page.props.directory?.visibleIds;
      const cta = page.props.cta;
      const proposal = !cta || cta.isVisible === false
        ? null : Array.isArray(cta.actions) ? cta.actions[0] ?? null : undefined;
      const hero = <ProjectsHero content={page.props.hero} proposal={proposal} />;
      return (
        <div className="space-y-0 pb-16">
          <PublicPageSections
            {...sectionProps}
            blocks={{
              hero,
              ...(previewSection === "cta" ? { cta: hero } : {}),
              directory: <ProjectsDirectoryView initialProjects={selectVisibleItems(projects, visibleIds, ({ id, slug }) => [id, slug])} curated={visibleIds != null} />,
            }}
          />
        </div>
      );
    }
    default:
      return <CustomPageContent page={page} previewSection={previewSection} />;
  }
}

function CustomPageContent({ page, previewSection }: CmsPageContentProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-8">
      {!previewSection && (
        <header className="space-y-3">
          <h1 className="font-serif text-3xl font-bold text-brand-primary-text sm:text-5xl">
            <TranslatedText>{page.title}</TranslatedText>
          </h1>
          {page.description && (
            <p className="leading-relaxed">
              <TranslatedText>{page.description}</TranslatedText>
            </p>
          )}
        </header>
      )}
      {page.sections
        .filter(({ id, isVisible }) => previewSection ? id === previewSection : isVisible)
        .map(({ id, title, subtitle, props }) => (
          <section key={id} data-cms-preview-block={previewSection ? "" : undefined} className="space-y-3 rounded-2xl border border-border bg-card p-6">
            {title && (
              <h2 className="font-serif text-2xl font-bold text-brand-primary-text">
                <TranslatedText>{title}</TranslatedText>
              </h2>
            )}
            {subtitle && (
              <p className="font-medium">
                <TranslatedText>{subtitle}</TranslatedText>
              </p>
            )}
            {props.description && (
              <p className="whitespace-pre-wrap">
                <TranslatedText>{props.description}</TranslatedText>
              </p>
            )}
            {props.cards?.map((card, index) => (
              <div key={index} className="space-y-1 border-t border-border pt-3">
                {card.imageUrl && brandLogoUrlSchema.safeParse(card.imageUrl).success && (
                  <Image src={card.imageUrl} alt={card.imageAlt ?? ""} width={640} height={360} unoptimized className="mb-3 h-auto w-full max-w-xl rounded-lg" />
                )}
                <h3 className="font-semibold">
                  <TranslatedText>{card.title}</TranslatedText>
                </h3>
                <p>
                  <TranslatedText>{card.description}</TranslatedText>
                </p>
              </div>
            ))}
            {props.actions?.map((action, index) => {
              const link = publicLinkSchema.safeParse(action.href);
              return (
                link.success && (
                  <Link
                    key={index}
                    className="mr-3 inline-block font-semibold text-brand-primary-text underline"
                    href={link.data}
                  >
                    <TranslatedText>{action.label}</TranslatedText>
                  </Link>
                )
              );
            })}
          </section>
        ))}
    </div>
  );
}
