import Image from "next/image";
import Link from "@/components/ui/app-link";
import {
  ArrowDown, ArrowRight, ArrowUpRight, Award, CalendarDays, Database, FileText,
  Globe2, House, Landmark, Layers, Mail, Newspaper, Palette, Users,
  type LucideIcon,
} from "lucide-react";
import { formatDateTimeVN, formatDateVN } from "@/lib/format-date";
import type { PageEntity } from "../types/page.types";

type OverviewPage = Pick<PageEntity, "id" | "name" | "slug" | "isPublished" | "updatedAt">;

const pageIcons: Partial<Record<string, LucideIcon>> = {
  home: House,
  "trang-chu": House,
  about: Landmark,
  forum: CalendarDays,
  awards: Award,
  projects: Layers,
  news: Newspaper,
  contact: Mail,
};

const shortcuts = [
  { href: "/admin/data?tab=news", title: "Bài viết", detail: "Soạn, sửa và xuất bản tin tức", icon: Newspaper },
  { href: "/admin/data", title: "Danh mục", detail: "Dự án, đối tác, diễn giả và giải thưởng", icon: Database },
  { href: "/admin/settings", title: "Nhận diện website", detail: "Logo, màu sắc, menu và chân trang", icon: Palette },
] as const;

const adminShortcuts = [
  { href: "/admin/inbox", title: "Hộp thư", detail: "Xem yêu cầu gửi từ website", icon: Mail },
  { href: "/admin/accounts", title: "Tài khoản", detail: "Cấp và quản lý quyền biên tập", icon: Users },
] as const;

export function AdminOverviewDashboard({ name, isAdmin, pages }: {
  name: string;
  isAdmin: boolean;
  pages: OverviewPage[] | null;
}) {
  const publishedCount = pages?.filter(({ isPublished }) => isPublished).length ?? 0;
  const updatedAt = pages?.reduce<string | undefined>((latest, page) => {
    return page.updatedAt && (!latest || page.updatedAt > latest) ? page.updatedAt : latest;
  }, undefined);
  const stats = [
    { label: "Trang công khai", value: pages ? publishedCount : "—", icon: Globe2, tone: "bg-primary/8 text-primary" },
    { label: "Trang chưa xuất bản", value: pages ? pages.length - publishedCount : "—", icon: FileText, tone: "bg-brand-accent-soft/60 text-brand-accent-ink" },
    { label: "Trang được cập nhật gần nhất", value: formatDateVN(updatedAt) || "—", icon: CalendarDays, tone: "bg-primary/8 text-primary" },
  ];

  return (
    <div className="mx-auto max-w-[82rem] space-y-5 pb-5 sm:space-y-6">
      <header className="relative isolate overflow-hidden rounded-2xl bg-[#103b32] px-5 py-7 text-white sm:px-9 sm:py-9 lg:px-10">
        <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-full opacity-65 sm:w-3/5 sm:opacity-100">
          <Image
            src="/videos/ninh-binh-intro.webp"
            alt=""
            fill
            loading="eager"
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover object-[center_52%]"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#103b32] via-[#103b32]/60 to-[#103b32]/15 sm:via-[#103b32]/30" />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#082c25]/65 via-transparent" aria-hidden />
        <div className="relative max-w-xl">
          <p className="mb-3 flex items-center gap-2.5 text-xs font-semibold tracking-wide text-[#fae4af]">
            <span className="h-px w-6 bg-[#e7c680]" aria-hidden />
            <span className="wrap-break-word">Xin chào, {name}</span>
          </p>
          <h1 className="font-serif text-[2.1rem] leading-[1.14] font-semibold tracking-[-0.025em] sm:text-[3rem]">
            Tổng quan quản trị
          </h1>
          <a
            href="#danh-sach-trang"
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#f5dfae] px-4 text-xs font-bold text-[#12392f] transition-colors hover:bg-[#ffebbe] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Chọn trang để biên tập <ArrowDown className="size-4" aria-hidden />
          </a>
        </div>
      </header>

      <dl aria-label="Tình trạng website" className="grid rounded-xl border border-border bg-card sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="flex min-w-0 items-center gap-3 border-b border-border px-4 py-3.5 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0 xl:px-5">
            <span className={`grid size-10 shrink-0 place-items-center rounded-lg ${tone}`}>
              <Icon className="size-[18px]" aria-hidden />
            </span>
            <div>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-0.5 text-[1.4rem] leading-tight font-bold tracking-tight text-primary tabular-nums">{value}</dd>
            </div>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-6">
        <section id="danh-sach-trang" aria-labelledby="dashboard-pages-heading" className="min-w-0 scroll-mt-3 rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-4 sm:px-6">
            <h2 id="dashboard-pages-heading" className="text-lg font-bold text-primary">
              Các trang website
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Mở một trang để chỉnh nội dung và xem trước.</p>
          </div>
          {pages?.length ? (
            <ul className="divide-y divide-border/80 px-2.5 py-1.5 sm:px-3">
              {pages.map(({ id, name, slug, isPublished, updatedAt }) => {
                const Icon = pageIcons[slug] ?? FileText;
                return (
                  <li key={id}>
                    <Link
                      href={`/admin/pages/${id}`}
                      className="group flex min-h-14 items-center gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:gap-3 sm:px-3"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/8 text-primary">
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold wrap-break-word text-foreground group-hover:text-primary">{name}</span>
                        {updatedAt && (
                          <time dateTime={updatedAt} className="block truncate text-xs text-muted-foreground" title={formatDateTimeVN(updatedAt, false)}>
                            {formatDateVN(updatedAt)}
                          </time>
                        )}
                      </div>
                      <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium leading-none ${isPublished ? "bg-primary/8 text-primary" : "bg-muted text-muted-foreground"}`}>
                        <span className="size-1.5 rounded-full bg-current" aria-hidden />
                        {isPublished ? "Công khai" : "Bản nháp"}
                      </span>
                      <ArrowRight className="ml-0.5 size-4 shrink-0 text-primary/65 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p role={pages ? undefined : "status"} className="px-4 py-6 text-sm text-muted-foreground sm:px-6">
              {pages ? "Chưa có trang nào để biên tập." : "Chưa tải được danh sách trang. Hãy thử tải lại."}
            </p>
          )}
        </section>

        <section aria-labelledby="dashboard-shortcuts-heading" className="min-w-0 rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-4 sm:px-6">
            <h2 id="dashboard-shortcuts-heading" className="text-lg font-bold text-primary">
              Truy cập nhanh
            </h2>
          </div>
          <ul className="space-y-2 p-3 sm:p-4">
            {(isAdmin ? [...shortcuts, ...adminShortcuts] : shortcuts).map(({ title, detail, icon: Icon, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-center gap-3 rounded-lg border border-border/80 bg-background/45 px-3 py-3 transition-colors hover:border-primary/35 hover:bg-primary/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-card text-primary ring-1 ring-border/80">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-foreground group-hover:text-primary">{title}</span>
                    <span className="block text-xs text-muted-foreground">{detail}</span>
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-primary/65" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
