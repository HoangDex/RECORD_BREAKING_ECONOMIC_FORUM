import { redirect } from "next/navigation";
import { CmsAccountsView } from "@/features/auth/components/cms-accounts-view";
import { cmsAccountsRepository } from "@/features/auth/repositories/cms-accounts.repository";
import { getCmsUser } from "@/features/auth/services/cms-session";

export const metadata = { title: "Tài khoản | Quản trị HEF" };

export default async function AdminAccountsPage() {
  const user = await getCmsUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/admin/dashboard");

  const accounts = await cmsAccountsRepository.list().catch(() => null);
  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <h1 className="font-serif text-3xl font-bold text-primary">Tài khoản</h1>
      {accounts ? <CmsAccountsView accounts={accounts} currentUserId={user.id} /> : (
        <p role="alert" className="rounded-xl border border-border bg-card p-4 text-sm">Chưa tải được danh sách tài khoản. Thử tải lại trang.</p>
      )}
    </div>
  );
}
