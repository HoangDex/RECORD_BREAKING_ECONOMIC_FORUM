import { redirect } from "next/navigation";

export const metadata = {
  title: "Quản trị nội dung HEF",
};

export default function AdminRootPage() {
  redirect("/admin/dashboard");
}
