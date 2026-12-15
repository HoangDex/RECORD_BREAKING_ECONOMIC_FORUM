import Link from "@/components/ui/app-link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { buildNewsEditorFields } from "@/features/pages/components/master-data-catalog-config";
import { masterDataRepository } from "@/features/pages/repositories/master-data.repository";
import { getPublicSiteSettings } from "@/features/site-settings/services/site-settings.service";
import { getAdvertisementCatalog, getArticleAdvertisementIds } from "../repositories/news-advertisements.repository";
import { newsRepository } from "../repositories/news.repository";
import { newsCatalogPath } from "../data/news-editor-paths";
import { newsEditorHtml } from "../services/news-content";
import { NewsEditorForm } from "./news-editor-form";

export async function NewsEditorScreen({ id }: { id?: string }) {
  if (!(await getCmsUser())) redirect("/login");

  const result = await Promise.all([
    masterDataRepository.getCategories(false),
    id ? masterDataRepository.getNewsById(id, true) : Promise.resolve(null),
    getPublicSiteSettings(),
    newsRepository.getArticleSummaries().catch(() => []),
    getAdvertisementCatalog(),
    id ? getArticleAdvertisementIds(id) : null,
  ]).catch(() => null);

  if (!result) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Link href={newsCatalogPath} className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft aria-hidden /> Danh sách bài viết
        </Link>
        <h1 className="text-2xl font-bold text-primary">{id ? "Sửa bài viết" : "Thêm bài viết"}</h1>
        <p role="alert" className="rounded-xl border border-border bg-card p-4 text-sm text-destructive">
          Chưa tải được dữ liệu bài viết. Hãy thử tải lại trang.
        </p>
      </div>
    );
  }

  const [categories, article, settings, articles, advertisements, advertisementIds] = result;
  if (id && !article) notFound();
  const fields = buildNewsEditorFields(
    categories,
    article ? { ...article, editorHtml: newsEditorHtml(article.content ?? "") } : undefined,
  );
  return (
    <NewsEditorForm
      key={id ?? "new"}
      id={id}
      initialSlug={article?.slug}
      fields={fields}
      settings={settings}
      articles={articles}
      advertisements={advertisements}
      initialAdvertisementIds={advertisementIds}
    />
  );
}
