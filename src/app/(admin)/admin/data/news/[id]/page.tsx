import { NewsEditorScreen } from "@/features/news/components/news-editor-screen";

export const metadata = { title: "Sửa bài viết | Quản trị" };

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NewsEditorScreen id={id} />;
}
