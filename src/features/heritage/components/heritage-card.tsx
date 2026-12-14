import Image from "next/image";
import Link from "@/components/ui/app-link";
import { MapPin, TrendingUp, Users, ShieldCheck, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { HeritageProject } from "../types/heritage.types";
import { UiText, TranslatedText } from "@/features/i18n/client";

interface HeritageCardProps {
  project: HeritageProject;
}

export function HeritageCard({ project }: HeritageCardProps) {
  const detailHref = `/projects/${project.slug || project.id}`;

  return (
    <div className="flex flex-col h-full hover:border-hef-jade transition-all shadow-xs hover:shadow-md group overflow-hidden rounded-2xl bg-card border border-brand-divider">
      {project.imageUrl && (
        <div className="relative w-full aspect-[16/10] bg-brand-divider/30 overflow-hidden">
          <Image
            src={project.imageUrl}
            alt={project.name}
            fill
            sizes="(max-width: 768px) 100vw, 350px"
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <Badge className="bg-hef-jade/90 backdrop-blur-md text-hef-ivory text-[11px] font-semibold border border-white/20 shadow-sm">
              <TranslatedText>{project.category}</TranslatedText>
            </Badge>
            <Badge
              className={`text-[10px] font-bold shadow-sm ${
                project.status === "Đang vận hành"
                  ? "bg-emerald-700 text-white"
                  : "bg-hef-gold text-secondary-foreground"
              }`}
            >
              <TranslatedText>{project.status}</TranslatedText>
            </Badge>
          </div>
          <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 text-xs text-white/95 font-medium drop-shadow-sm">
            <MapPin className="w-3.5 h-3.5 text-hef-gold shrink-0" />
            <span>
              <TranslatedText>{project.location}</TranslatedText>
            </span>
          </div>
        </div>
      )}

      <div className="p-5 pb-2 space-y-1.5">
        {!project.imageUrl && (
          <div className="flex items-center justify-between gap-2 mb-1">
            <Badge variant="outline" className="text-xs">
              <TranslatedText>{project.category}</TranslatedText>
            </Badge>
            <Badge
              variant={project.status === "Đang vận hành" ? "default" : "secondary"}
              className="text-xs"
            >
              <TranslatedText>{project.status}</TranslatedText>
            </Badge>
          </div>
        )}
        <h3 className="text-lg font-serif font-bold text-hef-charcoal group-hover:text-brand-primary-text transition-colors leading-snug">
          <Link href={detailHref} className="hover:text-primary transition-colors">
            <TranslatedText>{project.name}</TranslatedText>
          </Link>
        </h3>
        {!project.imageUrl && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" />
            <TranslatedText>{project.location}</TranslatedText>
          </p>
        )}
      </div>
      <div className="flex-1 space-y-3 p-5 pt-0 text-sm">
        <p className="text-xs text-brand-subtle-text line-clamp-2 leading-relaxed">
          <TranslatedText>{project.description}</TranslatedText>
        </p>
        <div className="grid grid-cols-3 gap-2 p-3 bg-hef-ivory border border-brand-divider/80 rounded-xl text-center">
          <div>
            <div className="text-[10px] text-brand-subtle-text flex items-center justify-center gap-1 mb-0.5">
              <TrendingUp className="w-3 h-3 text-emerald-600" />
              Doanh thu
            </div>
            <div className="font-bold text-xs text-brand-primary-text">
              <TranslatedText>{project.economicMetrics.annualRevenue}</TranslatedText>
            </div>
          </div>
          <div>
            <div className="text-[10px] text-brand-subtle-text flex items-center justify-center gap-1 mb-0.5">
              <Users className="w-3 h-3 text-hef-gold" />
              <UiText>Việc làm</UiText>
            </div>
            <div className="font-bold text-xs text-hef-charcoal">
              +{project.economicMetrics.jobsCreated}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-brand-subtle-text flex items-center justify-center gap-1 mb-0.5">
              <ShieldCheck className="w-3 h-3 text-amber-600" />
              <UiText>Quỹ bảo tồn</UiText>
            </div>
            <div className="font-bold text-xs text-hef-gold">
              <TranslatedText>{project.economicMetrics.conservationFundShare}</TranslatedText>
            </div>
          </div>
        </div>
      </div>
      <div className="p-5 pt-2 border-t border-brand-divider/60 mt-auto text-xs text-brand-subtle-text flex items-center justify-between">
        <span className="text-[11px] truncate max-w-[190px]">
          <TranslatedText>{project.highlights[0] || "Mô hình bảo tồn bền vững"}</TranslatedText>
        </span>
        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-primary-text hover:text-hef-gold transition-colors"
        >
          <UiText>Chi tiết </UiText>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
