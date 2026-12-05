import { redirect } from "next/navigation";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { SiteSettingsForm, siteSettingsService } from "@/features/site-settings";

export const metadata = { title: "Nhận diện website | Quản trị HEF" };

export default async function AdminSiteSettingsPage() {
  const user = await getCmsUser();
  if (!user) redirect("/login");

  const settings = await siteSettingsService.get();
  return (
    <div className="space-y-5">
      <h1 className="font-serif text-2xl font-bold text-brand-primary-text sm:text-3xl">Nhận diện website</h1>
      <SiteSettingsForm initial={settings} />
    </div>
  );
}
