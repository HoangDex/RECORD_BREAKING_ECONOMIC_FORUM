import { Metadata } from "next";
import { correctRecordForumSpelling } from "@/config/site";
import { notFound } from "next/navigation";
import { HeritageDetail } from "@/features/heritage";
import { publicPageData } from "@/features/pages/services/public-page-data.service";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await publicPageData.project(slug);
  if (!project) return { title: "Không tìm thấy dự án" };

  return {
    title: `${correctRecordForumSpelling(project.name)} | Dự án Kinh tế Di sản`,
    description: correctRecordForumSpelling(project.description),
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await publicPageData.project(slug);
  if (!project) notFound();

  return <HeritageDetail project={project} />;
}
