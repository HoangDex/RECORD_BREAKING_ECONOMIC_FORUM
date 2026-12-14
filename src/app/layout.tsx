import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { PublicLayoutShell } from "@/components/layout/public-layout-shell";
import { NavigationLoadingProvider } from "@/components/ui/navigation-loading";
import { QueryProvider } from "@/components/providers/query-provider";
import { siteConfig } from "@/config/site";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { getSiteAppearanceStyle } from "@/features/site-settings/data/site-appearance-style";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-hef-sans",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const { brand, metadata } = await getPublicSiteSettings();
  const title = metadata.title || `${siteConfig.vietnameseName} | ${siteConfig.name}`;
  const description = metadata.description || siteConfig.description;
  const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;

  return {
    metadataBase: new URL(productionDomain ? `https://${productionDomain}` : siteConfig.url),
    title: { default: title, template: `%s | ${siteConfig.name}` },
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
  const settings = await getPublicSiteSettings();

  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      className={`h-full antialiased scroll-smooth ${beVietnamPro.variable}`}
    >
      <body style={getSiteAppearanceStyle(settings.appearance)} className="min-h-full flex flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-sans">
        <QueryProvider>
          <NavigationLoadingProvider>
            <PublicLayoutShell settings={settings}>{children}</PublicLayoutShell>
          </NavigationLoadingProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
