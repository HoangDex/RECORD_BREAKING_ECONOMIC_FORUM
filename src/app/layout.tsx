import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { PublicLayoutShell } from "@/components/layout/public-layout-shell";
import { NavigationLoadingProvider } from "@/components/ui/navigation-loading";
import { OperationFeedbackProvider } from "@/components/ui/operation-feedback";
import { getCachedContentRevision } from "@/lib/public-content-cache";
import { QueryProvider } from "@/components/providers/query-provider";
import { siteConfig } from "@/config/site";
import { SiteBrandProvider } from "@/features/site-settings/components/site-brand-provider";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { getSiteAppearanceStyle } from "@/features/site-settings/data/site-appearance-style";
import { SiteCustomFont } from "@/features/site-settings/components/site-custom-font";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-hef-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { brand, metadata } = await getPublicSiteSettings();
  const title = metadata.title || `${brand.subtitle} | ${brand.title}`;
  const description = metadata.description || siteConfig.description;
  const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  return {
    metadataBase: new URL(productionDomain ? `https://${productionDomain}` : siteConfig.url),
    title: { default: title, template: `%s | ${brand.title}` },
    icons: { icon: brand.iconUrl || "/favicon.ico?v=2" },
    applicationName: brand.subtitle,
    description,
    openGraph: {
      siteName: brand.subtitle,
      title,
      description,
      ...(metadata.shareImage && { images: [metadata.shareImage] }),
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, revision] = await Promise.all([
    getPublicSiteSettings(),
    getCachedContentRevision().catch(() => null),
  ]);

  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`h-full antialiased scroll-smooth ${beVietnamPro.variable}`}
    >
      <body style={getSiteAppearanceStyle(settings.appearance)} className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-sans">
        <SiteCustomFont appearance={settings.appearance} />
        <QueryProvider>
          <NavigationLoadingProvider>
            <SiteBrandProvider brand={settings.brand}>
              <OperationFeedbackProvider>
                <PublicLayoutShell settings={settings} revision={revision}>{children}</PublicLayoutShell>
              </OperationFeedbackProvider>
            </SiteBrandProvider>
          </NavigationLoadingProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
