import { redirect } from "next/navigation";
import { getAdminPageNavigation } from "@/features/pages/services/admin-page-navigation.service";

export const metadata = {
  title: "Trang | Quản trị HEF",
  description: "Trung tâm quản trị nội dung website HEF CMS",
};

export default async function AdminPagesPage() {
  const pages = await getAdminPageNavigation();
  const page = pages.find(({ slug }) => slug === "home" || slug === "trang-chu") ?? pages[0];
  if (page) redirect(`/admin/pages/${page.id}`);

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header>
        <h1 className="font-serif text-3xl font-bold text-primary">Trang</h1>
        <p className="mt-1 text-sm text-muted-foreground">Chưa có trang nào để biên tập.</p>
      </header>
    </div>
  );
}
