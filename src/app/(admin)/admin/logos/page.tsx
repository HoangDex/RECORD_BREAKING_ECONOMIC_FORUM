import { getAdminPageNavigation } from "@/features/pages/services/admin-page-navigation.service";
import { PartnerLogoEditor } from "@/features/partner-logos/partner-logo-editor";
import { getPartnerLogoSettings } from "@/features/partner-logos/partner-logos.service";

export const metadata = { title: "Logo đối tác | Quản trị HEF" };

export default async function AdminPartnerLogosPage() {
  const [settings, pages] = await Promise.all([
    getPartnerLogoSettings(true).catch(() => null),
    getAdminPageNavigation(),
  ]);
  if (!settings) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-border bg-card p-4 text-sm text-destructive"
      >
        Chưa tải được danh sách logo. Hãy thử tải lại trang.
      </p>
    );
  }
  return (
    <PartnerLogoEditor
      initialGroups={settings.groups}
      initialLogos={settings.logos}
      pages={pages.filter(({ slug }) => slug !== "home")}
    />
  );
}
