import { redirect } from "next/navigation";
import { getCmsUser } from "@/features/auth/services/cms-session";
import { markContactProcessedAction } from "@/features/contact/actions/contact.actions";
import { contactService } from "@/features/contact/services/contact.service";
import { FormSubmitButton } from "@/components/ui/form-submit-button";
import { formatDateTimeVN } from "@/lib/format-date";

export const metadata = { title: "Hộp thư liên hệ" };

export default async function AdminInboxPage() {
  const user = await getCmsUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/admin/dashboard");

  const entries = await contactService.getInbox().catch(() => null);
  return (
    <div className="max-w-5xl space-y-4">
      <h1 className="font-serif text-2xl font-bold text-brand-primary-text sm:text-3xl">Hộp thư liên hệ</h1>
      {entries === null && <p role="alert">Chưa tải được hộp thư. Thử tải lại trang.</p>}
      {entries?.length === 0 && <p>Chưa có yêu cầu liên hệ.</p>}
      {entries?.map((entry) => (
        <article
          key={entry.id}
          className="space-y-3 rounded-xl border border-border bg-card p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-bold text-brand-primary-text">{entry.requestType}</h2>
              <p className="text-xs text-muted-foreground">
                {entry.trackingCode} · {formatDateTimeVN(entry.receivedAt)}
              </p>
            </div>
            {entry.processedAt ? (
              <span className="text-sm text-brand-primary-text">Đã xử lý</span>
            ) : (
              <form action={markContactProcessedAction}>
                <input type="hidden" name="id" value={entry.id} />
                <FormSubmitButton variant="outline" size="sm" pendingLabel="Đang cập nhật…">
                  Đánh dấu đã xử lý
                </FormSubmitButton>
              </form>
            )}
          </div>
          <p className="text-sm font-medium">
            {entry.fullName} · {entry.organization}
            {entry.position ? ` · ${entry.position}` : ""}
          </p>
          <p className="flex flex-wrap gap-3 text-sm text-brand-primary-text">
            <a className="underline" href={`mailto:${entry.email}`}>
              {entry.email}
            </a>
            <span>{entry.phone}</span>
          </p>
          <p className="text-sm wrap-break-word whitespace-pre-wrap">{entry.message}</p>
        </article>
      ))}
    </div>
  );
}
