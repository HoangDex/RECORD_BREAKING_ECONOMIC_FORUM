export const advertisementLayouts = ["cover", "split", "poster", "callout"] as const;

export const advertisementLayoutLabels = {
  cover: "Ảnh phủ nền",
  split: "Ảnh bên trái",
  poster: "Áp phích và tiêu đề",
  callout: "Nút nổi bật",
};

export const articleAdsCatalogPath = "/admin/data?tab=news-ads";
export const articleAdvertisementLimit = 8;

export type ArticleAdvertisement = {
  id: string;
  title: string;
  href: string;
  imageUrl: string;
  layout: (typeof advertisementLayouts)[number];
  visible: boolean;
  isDefault: boolean;
};

export type AdvertisementCatalogRecord = ArticleAdvertisement & {
  createdAt: string;
  updatedAt: string;
  articleCount: number;
};
