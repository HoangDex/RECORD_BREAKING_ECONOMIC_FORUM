"use client";

import { useEffect, useState } from "react";
import Link from "@/components/ui/app-link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import { useSiteBrand } from "@/features/site-settings/components/site-brand-provider";
import { siteConfig } from "@/config/site";
import { BrandLogo } from "@/components/icons/brand-logo";
import { HefIcon, type IconName } from "@/components/icons/hef-icon";
import { buttonVariants } from "@/components/ui/button";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { logoutCmsAction } from "@/features/auth/actions/auth-actions";
import { cmsRoleLabels, type CmsRole } from "@/features/auth/types/auth";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  user: { name: string; role: CmsRole };
  pages: { id: string; slug: string; name: string }[];
}

const navigation: { href: string; label: string; icon: IconName; adminOnly?: boolean }[] = [
  { href: "/admin/dashboard", label: "Tổng quan", icon: "LayoutDashboard" },
  { href: "/admin/pages", label: "Trang", icon: "FileText" },
  { href: "/admin/data", label: "Danh mục", icon: "Database" },
  { href: "/admin/logos", label: "Logo đối tác", icon: "Images" },
  { href: "/admin/settings", label: "Nhận diện website", icon: "Globe" },
  { href: "/admin/inbox", label: "Hộp thư", icon: "Mail", adminOnly: true },
  { href: "/admin/accounts", label: "Tài khoản", icon: "Users", adminOnly: true },
];

function AdminNavigation({ user, pages, onNavigate }: AdminSidebarProps & { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      <nav aria-label="Điều hướng quản trị" className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navigation.map(({ href, label, icon, adminOnly }) => {
          if (adminOnly && user.role !== "ADMIN") return null;
          const active = pathname === href || pathname.startsWith(`${href}/`);

          if (href === "/admin/pages" && pages.length > 0) {
            const currentPage = pages.find(({ id, slug }) => pathname === `${href}/${id}` || pathname === `${href}/${slug}`);

            return (
              <details key={href} open={active}>
                <summary
                  className={cn(
                    "group flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden",
                    active ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-muted hover:text-primary",
                  )}
                >
                  <HefIcon name={icon} size="sm" className="shrink-0" />
                  {label}
                  <HefIcon name="ChevronDown" size="xs" className="ml-auto group-open:rotate-180" />
                </summary>
                <ul className="ml-5 mt-1 space-y-0.5 border-l border-border pl-2">
                  {pages.map(({ id, name }) => (
                    <li key={id}>
                      <Link
                        href={`${href}/${id}`}
                        onClick={onNavigate}
                        aria-current={currentPage?.id === id ? "page" : undefined}
                        className="block rounded-md px-2 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-primary focus-visible:outline-2 focus-visible:outline-ring aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? (pathname === href ? "page" : "location") : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-muted hover:text-primary",
              )}
            >
              <HefIcon name={icon} size="sm" className="shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-2 border-t border-border p-3">
        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary">
          {user.name.trim().slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="text-xs text-muted-foreground">
            {cmsRoleLabels[user.role]}
          </p>
        </div>
        <form action={logoutCmsAction}>
          <FormSubmitButton navigation size="icon-lg" variant="ghost" aria-label="Đăng xuất" title="Đăng xuất">
            <HefIcon name="LogOut" size="sm" />
          </FormSubmitButton>
        </form>
      </div>
    </>
  );
}

export function AdminSidebar(props: AdminSidebarProps) {
  const shortName = useSiteBrand()?.shortName ?? siteConfig.shortName;
  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card lg:flex">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
        <Link href="/admin/dashboard" aria-label="Tổng quan quản trị" className="flex w-full min-w-0 items-center gap-2 text-sm font-bold text-primary focus-visible:outline-2 focus-visible:outline-ring">
          <BrandLogo variant="icon-only" size="sm" />
          <span className="min-w-0 truncate">Quản trị {shortName}</span>
        </Link>
      </div>
      <AdminNavigation {...props} />
    </aside>
  );
}

export function AdminMobileNav(props: AdminSidebarProps) {
  const shortName = useSiteBrand()?.shortName ?? siteConfig.shortName;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        aria-label="Mở menu quản trị"
        className={buttonVariants({ variant: "outline", size: "icon-lg", className: "size-11 lg:hidden" })}
      >
        <HefIcon name="Menu" size="sm" />
      </Dialog.Trigger>
      <Dialog.Portal keepMounted>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/45" />
        <Dialog.Popup className="hef-admin-scope fixed inset-y-0 left-0 z-50 flex w-72 max-w-[calc(100%-2rem)] flex-col border-r border-border bg-card text-foreground shadow-xl outline-none">
          <div className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4">
            <BrandLogo variant="icon-only" size="sm" />
            <Dialog.Title className="min-w-0 flex-1 truncate text-sm font-bold text-primary">Quản trị {shortName}</Dialog.Title>
            <Dialog.Close
              aria-label="Đóng menu quản trị"
              className={buttonVariants({ variant: "ghost", size: "icon-lg", className: "size-11" })}
            >
              <HefIcon name="X" size="sm" />
            </Dialog.Close>
          </div>
          <AdminNavigation {...props} onNavigate={() => setOpen(false)} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
