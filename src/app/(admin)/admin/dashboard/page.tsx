import { AdminOverviewDashboard } from "@/features/pages/components/admin-overview-dashboard";
import { getAdminPageOverview } from "@/features/pages/services/admin-page-navigation.service";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Tổng quan | Quản trị HEF",
  description: "Theo dõi và biên tập nội dung website Diễn đàn Kinh tế Di sản",
};

export default async function AdminDashboardPage() {
  const user = await getCmsUser();
  if (!user) redirect("/login");

  const pages = await getAdminPageOverview();
  return <AdminOverviewDashboard name={user.name} isAdmin={user.role === "ADMIN"} pages={pages} />;
}
