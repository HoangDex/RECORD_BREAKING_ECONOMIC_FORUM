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

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.vietnameseName} | ${siteConfig.name}`,
    template: `%s | ${siteConfig.name}`,
  },
  applicationName: siteConfig.vietnameseName,
  description:
    "Di sản kiến tạo giá trị – Phát triển hướng tương lai. Nền tảng kết nối tri thức, nguồn lực và sáng kiến phát huy giá trị di sản trong nền kinh tế đương đại.",
};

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
