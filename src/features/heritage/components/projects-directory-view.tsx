"use client";

import { LoadingStatus } from "@/components/ui/loading";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "@/components/ui/app-link";
import { Search, MapPin, ArrowRight, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StaggerContainer, StaggerItem, InteractiveCard } from "@/components/animations";
import type { HeritageProject } from "../types/heritage.types";
import { UiText, TranslatedText, useLanguage } from "@/features/i18n/client";

interface ProjectsDirectoryViewProps {
  initialProjects: HeritageProject[];
  curated?: boolean;
}

const PROJECT_GROUPS = [
  { id: "all", label: "Tất cả dự án" },
  { id: "di-san-nghe-thuat", label: "Di sản & Nghệ thuật" },
  { id: "kinh-te-cong-dong", label: "Kinh tế & Cộng đồng" },
  { id: "di-san-so", label: "Di sản số" },
  { id: "khong-gian-di-san", label: "Không gian Di sản" },
];

const ITEMS_PER_PAGE = 6;

function matchesGroup(item: HeritageProject, group: string) {
  switch (group) {
    case "di-san-nghe-thuat":
      return /Nghệ thuật|Thủ công|Gốm|Lụa/.test(item.category);
    case "kinh-te-cong-dong":
      return /Cộng đồng|Kinh tế|Du lịch/.test(item.category);
    case "di-san-so":
      return /Số|Công nghệ/.test(item.category) || /số hóa|3D/.test(item.description);
    case "khong-gian-di-san":
      return /Không gian|Đô thị|UNESCO/.test(item.category);
    default:
      return true;
  }
}

export function ProjectsDirectoryView({ initialProjects, curated = false }: ProjectsDirectoryViewProps) {
  const language = useLanguage();
  const translateLabel = (text: string) => language?.t(text) ?? text;
  const [selectedGroup, setSelectedGroup] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [fetchedProjects, setProjects] = useState<HeritageProject[]>(initialProjects);
  const [fetchedTotal, setTotalItems] = useState<number>(initialProjects.length);
  const [isLoading, setIsLoading] = useState(false);

  const term = searchQuery.trim().toLocaleLowerCase("vi");
  const matches = curated ? initialProjects.filter((item) =>
    matchesGroup(item, selectedGroup) &&
    (!term || `${item.name} ${item.location} ${item.description}`.toLocaleLowerCase("vi").includes(term))
  ) : undefined;
  const start = (currentPage - 1) * ITEMS_PER_PAGE;
  const projects = matches?.slice(start, start + ITEMS_PER_PAGE) ?? fetchedProjects;
  const totalItems = matches?.length ?? fetchedTotal;

  useEffect(() => {
    if (curated) return;
    let isMounted = true;
    const controller = new AbortController();

    async function fetchPaginatedProjects() {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: String(ITEMS_PER_PAGE),
        });
        if (searchQuery.trim()) {
          params.set("search", searchQuery.trim());
        }

        const res = await fetch(`/api/projects?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch paginated projects");
        const json = await res.json();

        if (isMounted && Array.isArray(json.data)) {
          const rawList = json.data as HeritageProject[];
          const groupFiltered = rawList.filter((item) => matchesGroup(item, selectedGroup));

          setProjects(groupFiltered);
          setTotalItems(
            selectedGroup === "all"
              ? (json.meta?.pagination?.total ?? rawList.length)
              : groupFiltered.length
          );
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        if (isMounted) {
          setProjects(initialProjects);
          setTotalItems(initialProjects.length);
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchPaginatedProjects();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [currentPage, selectedGroup, searchQuery, initialProjects, curated]);

  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

  return (
    <section id="danh-muc-du-an" className="py-12 scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-8 max-w-7xl space-y-8">
        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
            {PROJECT_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                onClick={() => {
                  setSelectedGroup(group.id);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-xs text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer ${
                  selectedGroup === group.id
                    ? "bg-hef-jade text-primary-foreground"
                    : "bg-card text-brand-detail-text border border-border hover:border-hef-jade"
                }`}
              >
                <UiText>{group.label}</UiText>
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-brand-detail-text" />
            <Input
              placeholder={translateLabel("Tìm theo tên, địa phương...")}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-9 bg-card border-border rounded-xs text-xs h-9"
            />
          </div>
        </div>

        {isLoading && <LoadingStatus label={translateLabel("Đang tải dự án…")} />}
        {/* 3-Column Grid of Project Cards */}
        {projects.length > 0 ? (
          <div className={isLoading ? "opacity-60 transition-opacity" : ""}>
            <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((proj) => (
                <StaggerItem key={proj.id}>
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="group block h-full cursor-pointer"
                  >
                    <InteractiveCard className="h-full">
                      <div className="border border-border bg-card hover:shadow-md transition-all h-full flex flex-col justify-between hover:border-hef-jade overflow-hidden rounded-xs">
                        {/* Project Image Banner */}
                        {proj.imageUrl ? (
                          <div className="relative w-full aspect-[16/10] bg-border/30 overflow-hidden">
                            <Image
                              src={proj.imageUrl}
                              alt={proj.name}
                              fill
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                            {/* Badges on Image */}
                            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                              <Badge className="bg-hef-jade text-primary-foreground text-[11px] font-semibold border border-white/20 rounded-xs">
                                <TranslatedText>{proj.category}</TranslatedText>
                              </Badge>
                              <Badge
                                className={`text-[10px] font-bold rounded-xs ${
                                  proj.status === "Đang vận hành"
                                    ? "bg-emerald-700 text-white"
                                    : "bg-hef-gold text-secondary-foreground"
                                }`}
                              >
                                <TranslatedText>{proj.status}</TranslatedText>
                              </Badge>
                            </div>

                            {/* Location pin on image */}
                            <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 text-xs text-white/95 font-medium drop-shadow-sm">
                              <MapPin className="w-3.5 h-3.5 text-hef-gold shrink-0" />
                              <span>
                                <TranslatedText>{proj.location}</TranslatedText>
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="p-5 pb-0">
                            <div className="flex items-center justify-between gap-2">
                              <Badge className="bg-hef-jade text-primary-foreground text-[11px] font-medium rounded-xs">
                                <TranslatedText>{proj.category}</TranslatedText>
                              </Badge>
                              <Badge
                                variant="outline"
                                className="text-[10px] border-hef-gold text-brand-primary-text font-semibold rounded-xs"
                              >
                                <TranslatedText>{proj.status}</TranslatedText>
                              </Badge>
                            </div>
                          </div>
                        )}

                        <div className="p-5 pb-3 space-y-2">
                          <h3 className="text-lg font-serif font-bold text-foreground group-hover:text-brand-primary-text transition-colors leading-snug line-clamp-2">
                            <TranslatedText>{proj.name}</TranslatedText>
                          </h3>

                          <p className="text-xs text-brand-detail-text line-clamp-2 leading-relaxed">
                            <TranslatedText>{proj.description}</TranslatedText>
                          </p>
                        </div>

                        <div className="p-5 pt-0 space-y-3">
                          {/* Economic Factsheet */}
                          <div className="grid grid-cols-3 gap-2 p-3 rounded-xs bg-muted border border-border text-center">
                            <div>
                              <span className="block text-[10px] text-brand-detail-text uppercase tracking-wider font-medium">
                                Doanh thu
                              </span>
                              <span className="text-xs font-bold text-brand-primary-text truncate block mt-0.5">
                                <TranslatedText>
                                  {proj.economicMetrics.annualRevenue}
                                </TranslatedText>
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-brand-detail-text uppercase tracking-wider font-medium">
                                <UiText>Việc làm</UiText>
                              </span>
                              <span className="text-xs font-bold text-foreground block mt-0.5">
                                +{proj.economicMetrics.jobsCreated}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-brand-detail-text uppercase tracking-wider font-medium">
                                <UiText>Quỹ bảo tồn</UiText>
                              </span>
                              <span className="text-xs font-bold text-brand-accent-ink block mt-0.5">
                                <TranslatedText>
                                  {proj.economicMetrics.conservationFundShare}
                                </TranslatedText>
                              </span>
                            </div>
                          </div>

                          <div className="pt-2 flex items-center justify-between text-xs font-semibold text-brand-primary-text">
                            <span className="flex items-center gap-1">
                              <Sparkles className="w-3 h-3 text-hef-gold" />
                              <UiText>Xem hồ sơ & giải pháp</UiText>
                            </span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </InteractiveCard>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        ) : (
          <div className="p-12 text-center bg-card rounded-xs border border-border text-brand-detail-text text-sm">
            <UiText>Không tìm thấy dự án nào phù hợp với bộ lọc tìm kiếm.</UiText>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-6 border-t border-border">
            <span className="text-xs text-brand-detail-text">
              <UiText>Trang</UiText> <strong className="text-foreground">{currentPage}</strong> /{" "}
              {totalPages}
              <UiText> (Tổng</UiText> {totalItems}
              <UiText> dự án)</UiText>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold border border-border bg-card text-foreground hover:border-hef-jade disabled:opacity-40 cursor-pointer rounded-xs"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <UiText>Trước</UiText>
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold border border-border bg-card text-foreground hover:border-hef-jade disabled:opacity-40 cursor-pointer rounded-xs"
              >
                <UiText>Sau</UiText>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
