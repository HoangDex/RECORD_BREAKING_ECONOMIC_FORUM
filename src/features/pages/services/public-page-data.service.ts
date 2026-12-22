import { cachePublicRead } from "@/lib/public-content-cache";
import { aboutService } from "@/features/about/services/about.service";
import { awardsService } from "@/features/awards/services/awards.service";
import { contactService } from "@/features/contact/services/contact.service";
import { forumService } from "@/features/forum/services/forum.service";
import { heritageService } from "@/features/heritage/services/heritage.service";
import { homeService } from "@/features/home/services/home.service";
import { newsService } from "@/features/news/services/news.service";
import { getPartnerLogoSettings } from "@/features/partner-logos/partner-logos.service";
import type { PageEntity, PagePropsMap } from "../types/page.types";

export const readHomeEvent = (page: PageEntity) => homeService.getActiveEvent(page);
export const readHomeContent = (page: PageEntity) => homeService.getHomePageData(page);
export const readAwardContent = (props?: PagePropsMap) => awardsService.getAwardsPageData(props);
export const readAboutContent = (props?: PagePropsMap) => aboutService.getAboutPageData(props);
export const readForumContent = (props: PagePropsMap) => forumService.getActiveEdition(props);
export const readNewsContent = (props: PagePropsMap) => newsService.getNewsPageData(props);
export const readContactContent = (props: PagePropsMap) => contactService.getContactPageData(props);
export const readProjectList = () => heritageService.getProjects();

export const publicPageData = {
  home: cachePublicRead("home", readHomeContent),
  awards: cachePublicRead("awards", readAwardContent),
  about: cachePublicRead("about", readAboutContent),
  forum: cachePublicRead("forum", readForumContent),
  news: cachePublicRead("news", readNewsContent),
  contact: cachePublicRead("contact", readContactContent),
  projects: cachePublicRead("projects", readProjectList),
  project: cachePublicRead("project-by-slug", (slug: string) => heritageService.getProjectBySlug(slug)),
  edition: cachePublicRead("forum-edition", (year: number) => forumService.getEdition(year)),
  editions: cachePublicRead("forum-editions", () => forumService.getAllEditions()),
  logos: cachePublicRead("partner-logos", () => getPartnerLogoSettings()),
};
