"use client";

import { useRef, useState, useTransition, type FormEvent, type MouseEvent } from "react";
import Link from "@/components/ui/app-link";
import { useReplaceWithLoading } from "@/components/ui/navigation-loading";
import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft, Eye, Save, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newsSlugFromTitle } from "../data/news-slug";
import { LoadingStatus } from "@/components/ui/loading";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { brandLogoUrlSchema } from "@/features/site-settings/schemas/site-settings.schema";
import { ImageUploadScope, useImageUploadStatus } from "@/features/media/components/image-field";
import { saveNewsEditor, type CatalogField } from "@/features/pages/components/master-data-catalog-config";
import { CatalogInput, formValues } from "@/features/pages/components/master-data-catalog-form";
import { previewNewsContent } from "../actions/news-preview.actions";
import type { NewsArticlePresentation } from "./news-article-content";
import type { NewsItem } from "../types/news.types";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { LanguageProvider } from "@/features/i18n/client";
import {
  articleAdsCatalogPath,
  articleAdvertisementLimit,
  type ArticleAdvertisement,
} from "../data/news-advertisements";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import type { SiteSettings } from "@/features/site-settings/types/site-settings.types";
import { NewsDetailView } from "./news-detail-view";
import { newsCatalogPath } from "../data/news-editor-paths";

const contentFields = ["excerpt", "content"];
const publicationFields = ["status", "categoryId", "publishedAt"];
const authorFields = ["coverImageUrl", "authorName", "authorTitle", "readingTimeMinutes"];

type ArticlePreview = NewsArticlePresentation & Pick<NewsItem, "slug" | "tags" | "categoryId">;

export function NewsEditorForm({ id, initialSlug, fields, settings, articles, advertisements, initialAdvertisementIds }: {
  id?: string;
  initialSlug?: string;
  fields: CatalogField[];
  settings: SiteSettings;
  articles: NewsItem[];
  advertisements: ArticleAdvertisement[];
  initialAdvertisementIds: string[] | null;
}) {
  const replace = useReplaceWithLoading();
  const [pending, startTransition] = useTransition();
  const operations = useOperationFeedback();
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<ArticlePreview>();
  const [previewError, setPreviewError] = useState("");
  const [previewPending, startPreview] = useTransition();
  const { uploading, reportUpload } = useImageUploadStatus();
  const heading = id ? "Sửa bài viết" : "Thêm bài viết";
  const fieldsByName = new Map(fields.map((field) => [field.name, field]));
  const initialTitle = String(fieldsByName.get("title")?.value ?? "");
  const [title, setTitle] = useState(initialTitle);
  const [customSlug, setCustomSlug] = useState<string>();
  const suggestedSlug = initialSlug ?? (title.trim() ? newsSlugFromTitle(title) : "");
  const slug = customSlug?.trim() || suggestedSlug;
  const [usesDefaultAds, setUsesDefaultAds] = useState(initialAdvertisementIds === null);
  const [selectedAds, setSelectedAds] = useState(initialAdvertisementIds ?? []);
  const byAdId = new Map(advertisements.map((ad) => [ad.id, ad]));
  const promotions = usesDefaultAds ? advertisements.filter(({ isDefault }) => isDefault) : selectedAds.flatMap((id) => {
    const ad = byAdId.get(id);
    return ad ? [ad] : [];
  });
  const position = articles.findIndex((article) => article.id === id);
  const original = articles[position];
  const related = articles.filter((article) => article.id !== id);
  const relatedArticles = preview ? [
    ...related.filter((article) => article.categoryId === preview.categoryId),
    ...related.filter((article) => article.categoryId !== preview.categoryId),
  ].slice(0, 5) : [];

  function renderFields(names: string[]) {
    return names.map((name) => {
      const field = fieldsByName.get(name);
      return field && <CatalogInput key={name} field={field} pending={pending} />;
    });
  }

  function openPreview() {
    const form = formRef.current;
    if (!form || uploading || pending || previewPending) return;

    const data = new FormData(form);
    const read = (name: string) => String(data.get(name) ?? "").trim();
    const categoryName = fieldsByName.get("categoryId")?.options?.find(({ id }) => String(id) === read("categoryId"))?.name;
    const cover = brandLogoUrlSchema.safeParse(read("coverImageUrl"));
    const publicationDate = read("publishedAt");
    const article = {
      title: read("title") || "Bài viết chưa có tiêu đề",
      slug,
      tags: original?.tags ?? [],
      isFeatured: original?.isFeatured,
      categoryId: Number(read("categoryId")),
      categoryName: categoryName || "Tin tức",
      coverImage: cover.success ? cover.data : "",
      author: { name: read("authorName") || "Ban Biên tập", title: read("authorTitle"), organization: original?.author.organization || settings.brand.subtitle },
      publishedAt: publicationDate ? `${publicationDate}+07:00` : "",
      readingMinutes: Number(read("readingTimeMinutes")) || 5,
      sapo: read("excerpt"),
    };

    setPreview(undefined);
    setPreviewError("");
    startPreview(async () => {
      try {
        const result = await previewNewsContent(data.get("content") ?? "");
        if (result.error) setPreviewError(result.error);
        else setPreview({ ...article, content: result.content ?? "" });
      } catch {
        setPreviewError("Chưa mở được bản xem trước. Hãy thử lại.");
      }
    });
  }

  function preventPreviewNavigation(event: MouseEvent<HTMLElement>) {
    if (event.target instanceof Element && event.target.closest("a")) event.preventDefault();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || uploading) return;

    const values: Record<string, unknown> = formValues(fields, new FormData(event.currentTarget), Boolean(id));
    const requestedSlug = customSlug?.trim();
    if (requestedSlug && requestedSlug !== initialSlug) values.slug = requestedSlug;
    const advertisementIds = usesDefaultAds ? null : selectedAds;
    if (JSON.stringify(advertisementIds) !== JSON.stringify(initialAdvertisementIds)) {
      values.advertisementIds = advertisementIds;
    }
    if (id && Object.keys(values).length === 0) {
      replace(newsCatalogPath);
      return;
    }

    setError("");
    startTransition(async () => {
      const operation = operations?.begin("Đang lưu bài viết…");
      try {
        const result = await saveNewsEditor(id ?? null, values);
        if (!result.success) {
          operation?.error("Lưu bài viết thất bại");
          setError(result.error || "Chưa lưu được bài viết.");
          return;
        }
        operation?.success("Đã lưu bài viết");
        replace(newsCatalogPath);
      } catch {
        operation?.error("Lưu bài viết thất bại");
        setError("Chưa lưu được bài viết. Kiểm tra kết nối và thử lại.");
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={submit} aria-labelledby="news-editor-heading" className="mx-auto max-w-[1500px] space-y-4 pb-6">
      <div className="sticky top-0 z-20 rounded-xl border border-border bg-card px-3 py-3 shadow-sm sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Link href={newsCatalogPath} className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2" })}>
              <ArrowLeft aria-hidden /> Danh sách bài viết
            </Link>
            <h1 id="news-editor-heading" className="mt-1 text-xl font-bold text-primary sm:text-2xl">{heading}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Dialog.Root>
              <Dialog.Trigger
                onClick={openPreview}
                disabled={pending || uploading || previewPending}
                className={buttonVariants({ variant: "outline", className: "h-10" })}
              >
                <Eye aria-hidden /> Xem trước bài viết
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/45" />
                <Dialog.Popup className="fixed inset-x-2 top-1/2 z-50 mx-auto flex max-h-[92dvh] max-w-[1600px] -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-xl sm:inset-x-5">
                  <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
                    <Dialog.Title className="font-semibold text-primary">Xem trước bài viết</Dialog.Title>
                    <Dialog.Close aria-label="Đóng bản xem trước" className={buttonVariants({ variant: "ghost", size: "icon" })}>
                      <X aria-hidden />
                    </Dialog.Close>
                  </div>
                  <div className="min-h-0 overflow-y-auto overscroll-contain">
                    {previewPending && <LoadingStatus label="Đang mở bản xem trước…" className="min-h-44 justify-center" />}
                    {previewError && <p role="alert" className="p-4 text-sm text-destructive">{previewError}</p>}
                    {preview && (
                      <div onClickCapture={preventPreviewNavigation} onAuxClickCapture={preventPreviewNavigation}>
                        <LanguageProvider>
                          <Header settings={settings} previewPath="/news" />
                          <NewsDetailView
                            article={preview}
                            relatedArticles={relatedArticles}
                            prevArticle={position > 0 ? articles[position - 1] : null}
                            nextArticle={position >= 0 ? articles[position + 1] : null}
                            promotions={promotions}
                            preview
                          />
                          <Footer settings={settings} />
                        </LanguageProvider>
                      </div>
                    )}
                  </div>
                </Dialog.Popup>
              </Dialog.Portal>
            </Dialog.Root>
            <Button type="submit" className="h-10 shrink-0" loading={pending || uploading}>
              <Save className="size-4" aria-hidden />
              {pending ? "Đang lưu…" : uploading ? "Đang tải tệp…" : "Lưu bài viết"}
            </Button>
          </div>
        </div>
        {error && <p role="alert" className="mt-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      </div>
      <ImageUploadScope.Provider value={reportUpload}>
        <fieldset disabled={pending || uploading} className="grid min-w-0 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,22rem)]">
          <div className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
            <label className="grid gap-1.5 text-sm font-medium">
              Tiêu đề
              <Input name="title" value={title} required maxLength={255} onChange={(event) => setTitle(event.target.value)} className="h-10 bg-background" />
            </label>
            {renderFields(contentFields)}
          </div>
          <aside className="grid min-w-0 gap-4">
            <section aria-labelledby="news-publication-heading" className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 id="news-publication-heading" className="font-semibold text-primary">Xuất bản</h2>
              {renderFields(publicationFields)}
              <label className="grid gap-1.5 text-sm font-medium">
                Tên trong đường dẫn
                <Input
                  name="slug"
                  value={customSlug ?? suggestedSlug}
                  maxLength={255}
                  placeholder={suggestedSlug || "Nhập tiêu đề để tạo đường dẫn"}
                  onChange={(event) => setCustomSlug(event.target.value)}
                />
              </label>
            </section>
            <section aria-labelledby="news-details-heading" className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4">
              <h2 id="news-details-heading" className="font-semibold text-primary">Thông tin bài viết</h2>
              {renderFields(authorFields)}
            </section>
            <section aria-labelledby="news-ads-heading" className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="news-ads-heading" className="font-semibold text-primary">Quảng cáo</h2>
                <Link href={articleAdsCatalogPath} target="_blank" rel="noopener" className="text-sm font-medium text-primary underline">
                  Danh mục quảng cáo
                </Link>
              </div>
              <label className="grid gap-1.5 text-sm font-medium">
                Quảng cáo của bài viết
                <select
                  className="h-10 rounded-lg border border-input bg-background px-2"
                  value={usesDefaultAds ? "default" : "selected"}
                  onChange={(event) => setUsesDefaultAds(event.target.value === "default")}
                >
                  <option value="default">Dùng quảng cáo mặc định</option>
                  <option value="selected">Chọn riêng cho bài viết</option>
                </select>
              </label>
              {usesDefaultAds ? (
                <p className="text-sm text-muted-foreground">{promotions.filter(({ visible }) => visible).length} quảng cáo mặc định đang hiển thị.</p>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">
                    {selectedAds.length}/{articleAdvertisementLimit} đã chọn. Để trống nếu bài này không cần quảng cáo.
                  </p>
                  {advertisements.length > 0 ? (
                    <div className="max-h-72 space-y-1 overflow-y-auto">
                      {advertisements.map((ad) => {
                        const checked = selectedAds.includes(ad.id);
                        return (
                          <label key={ad.id} className="flex min-w-0 items-center gap-2 rounded-lg border border-border p-2 text-sm">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={!checked && selectedAds.length >= articleAdvertisementLimit}
                              onChange={(event) => {
                                const checked = event.target.checked;
                                setSelectedAds((ids) => checked ? [...ids, ad.id] : ids.filter((id) => id !== ad.id));
                              }}
                            />
                            <ContentThumbnail url={ad.imageUrl} className="h-9 w-12 shrink-0" sizes="48px" />
                            <span className="min-w-0">
                              <span className="block wrap-break-word font-medium">{ad.title}</span>
                              {!ad.visible && <span className="text-xs text-muted-foreground">Đang ẩn</span>}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : <p className="text-sm text-muted-foreground">Danh mục chưa có quảng cáo.</p>}
                </>
              )}
            </section>
          </aside>
        </fieldset>
      </ImageUploadScope.Provider>
    </form>
  );
}
