import { articleAdsCatalogPath } from "@/features/news/data/news-advertisements";
import { redirect } from "next/navigation";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { SiteSettingsForm, siteSettingsService } from "@/features/site-settings";

export const metadata = { title: "Nhận diện website" };

export default async function AdminSiteSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const user = await getCmsUser();
  if (!user) redirect("/login");

  const { tab } = await searchParams;
  if (tab === "quang-cao") redirect(articleAdsCatalogPath);
  const snapshot = await siteSettingsService.getSnapshot();
  return (
    <div className="space-y-5">
      <h1 className="font-serif text-2xl font-bold text-brand-primary-text sm:text-3xl">Nhận diện website</h1>
      <SiteSettingsForm initial={snapshot.settings} initialRevision={snapshot.revision} />
    </div>
  );
}
