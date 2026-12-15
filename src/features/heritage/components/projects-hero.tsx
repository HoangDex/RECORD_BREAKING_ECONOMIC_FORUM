import Link from "@/components/ui/app-link";
import { PageHero, pageHeroDescription, pageHeroTitle } from "@/components/common/page-hero";
import { HefIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UiText, TranslatedText } from "@/features/i18n/client";
import { cn } from "@/lib/utils";
import type { ActionItem } from "@/features/pages/types/page.types";

const defaultProjectProposal: ActionItem = {
  label: "Gửi Đề Xuất Dự Án Mới",
  href: "/contact?loai=du-an#contact-form",
};

export function ProjectsHero({
  content,
  proposal,
}: {
  content?: { title?: string; description?: string; badge?: string; imageUrl?: string };
  proposal?: ActionItem | null;
}) {
  const action = proposal === undefined ? defaultProjectProposal : proposal;
  return (
    <PageHero image={content?.imageUrl} contentClassName="space-y-5">
      <div className="flex flex-wrap justify-center gap-2">
        <Badge className="bg-hef-jade px-3 py-1 text-primary-foreground">
          <TranslatedText>{content?.badge || "Cơ Sở Dữ Liệu Thực Tiễn"}</TranslatedText>
        </Badge>
        <Badge variant="outline" className="border-brand-divider bg-brand-accent-light text-brand-on-accent-light">
          <UiText>Mô Hình Điển Hình</UiText>
        </Badge>
      </div>

      <h1 className={pageHeroTitle}>
        <TranslatedText>
          {content?.title || "Danh Mục Dự Án & Sáng Kiến Kinh Tế Di Sản"}
        </TranslatedText>
      </h1>

      <p className={pageHeroDescription}>
        <TranslatedText>
          {content?.description ||
            "Khám phá những dự án và mô hình góp phần bảo tồn, làm mới và phát huy nguồn lực di sản thông qua sáng tạo, công nghệ, kinh tế cộng đồng và hợp tác liên ngành."}
        </TranslatedText>
      </p>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {action && <Link
          href={action.href}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-auto min-h-10 max-w-full gap-2 bg-hef-jade px-4 py-2 whitespace-normal text-primary-foreground hover:bg-hef-jade-dark"
          )}
        >
          <HefIcon name={action.icon} fallback="PlusCircle" size="sm" aria-hidden="true" />
          <TranslatedText>{action.label}</TranslatedText>
          <HefIcon name="ArrowRight" size="sm" aria-hidden="true" />
        </Link>}
        <a
          href="#danh-muc-du-an"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-auto min-h-10 max-w-full gap-2 border-input bg-card px-4 py-2 whitespace-normal text-brand-primary-text hover:bg-muted hover:text-brand-primary-text"
          )}
        >
          <HefIcon name="Compass" size="sm" aria-hidden="true" />
          <UiText>Khám Phá Các Nhóm Dự Án</UiText>
        </a>
      </div>

      <p className="mx-auto flex max-w-2xl items-center justify-center gap-2 text-xs text-muted-foreground">
        <HefIcon name="ShieldCheck" size="sm" variant="gold" aria-hidden="true" />
        <span>
          <TranslatedText>
            100% dự án trong danh mục đều được Ban Thư ký thẩm định thực địa và kiểm chứng số liệu
            kinh tế.
          </TranslatedText>
        </span>
      </p>
    </PageHero>
  );
}
