export const newsCatalogPath = "/admin/data?tab=news";

export function newsEditorPath(id?: string) {
  return `/admin/data/news/${id ? encodeURIComponent(id) : "new"}`;
}
