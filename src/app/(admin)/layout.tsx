import React from "react";
import Link from "@/components/ui/app-link";
import { AdminMobileNav, AdminSidebar } from "@/components/layout/admin-sidebar";
import { BrandLogo } from "@/components/icons/brand-logo";
import { HefIcon } from "@/components/icons/hef-icon";
import { buttonVariants } from "@/components/ui/button";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { getAdminPageNavigation } from "@/features/pages/services/admin-page-navigation.service";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await getPublicSiteSettings();
  const title = `Quản trị ${brand.shortName}`;
  return {
    title: { default: title, template: `%s | ${title}` },
    description: `Hệ thống quản trị nội dung của ${brand.subtitle}`,
  };
}

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const user = await getCmsUser();
  if (!user) redirect("/login");
  const profile = { name: user.name, role: user.role };
  const [pages, { brand }] = await Promise.all([getAdminPageNavigation(), getPublicSiteSettings()]);

  return (
    <div className="hef-admin-scope flex h-dvh w-full overflow-hidden bg-background font-sans text-foreground">
      <AdminSidebar user={profile} pages={pages} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <AdminMobileNav user={profile} pages={pages} />
            <div className="min-w-0 lg:hidden">
              <BrandLogo variant="icon-only" size="sm" />
            </div>
            <span className="hidden text-sm text-muted-foreground lg:inline">{brand.subtitle}</span>
          </div>

          <Link href="/" target="_blank" rel="noopener" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <span>Xem website</span>
            <HefIcon name="ExternalLink" size="xs" />
          </Link>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
