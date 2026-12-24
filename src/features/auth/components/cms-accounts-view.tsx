"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { useRouter } from "next/navigation";
import { useReplaceWithLoading } from "@/components/ui/navigation-loading";
import { Dialog } from "@base-ui/react/dialog";
import { Pencil, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCmsAccountAction, updateCmsAccountAction } from "../actions/cms-account.actions";
import { cmsRoleLabels, type CmsAccount } from "../types/auth";

const selectClass = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60";

export function CmsAccountsView({ accounts, currentUserId }: { accounts: CmsAccount[]; currentUserId: string }) {
  const router = useRouter();
  const replace = useReplaceWithLoading();
  const [dialog, setDialog] = useState<{ account?: CmsAccount } | null>(null);
  const [feedback, setFeedback] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const operations = useOperationFeedback();
  const editing = dialog?.account;
  const ownAccount = editing?.id === currentUserId;

  function open(account?: CmsAccount) {
    setFeedback("");
    setNotice("");
    setDialog({ account });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog || pending) return;

    const form = new FormData(event.currentTarget);
    const details = {
      name: form.get("name"), email: form.get("email"),
      role: ownAccount ? "ADMIN" : form.get("role"),
      password: form.get("password"), confirmPassword: form.get("confirmPassword"),
    };
    setFeedback("");
    startTransition(async () => {
      const operation = operations?.begin(editing ? "Đang lưu tài khoản…" : "Đang tạo tài khoản…");
      try {
        const result = editing
          ? await updateCmsAccountAction(editing.id, { ...details, enabled: ownAccount || form.get("status") === "enabled", updatedAt: editing.updatedAt })
          : await createCmsAccountAction(details);
        if ("error" in result) {
          operation?.error("Lưu tài khoản thất bại");
          setFeedback(result.error);
          return;
        }
        operation?.success(editing ? "Đã cập nhật tài khoản" : "Tài khoản mới đã được tạo");
        setDialog(null);
        if (result.reauthenticate) {
          replace("/login");
          return;
        }
        setNotice(editing ? "Đã lưu thay đổi tài khoản." : "Đã tạo tài khoản.");
        router.refresh();
      } catch {
        operation?.error("Lưu tài khoản thất bại");
        setFeedback("Chưa lưu được tài khoản. Hãy thử lại.");
      }
    });
  }

  return (
    <section className="space-y-3" aria-label="Danh sách tài khoản">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{accounts.length} tài khoản quản trị website</p>
        <Button type="button" size="lg" onClick={() => open()}><Plus className="size-4" aria-hidden /> Tạo tài khoản</Button>
      </div>
      {notice && <p role="status" className="text-sm text-primary">{notice}</p>}
      <ul className="divide-y divide-border rounded-xl border border-border bg-card">
        {accounts.map((account) => (
          <li key={account.id} className="flex flex-wrap items-center gap-3 p-3 sm:px-4">
            <div className="flex min-w-0 flex-1 basis-full items-center gap-3 sm:basis-52">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 font-semibold text-primary" aria-hidden>{account.name.slice(0, 1).toLocaleUpperCase("vi")}</span>
              <div className="min-w-0">
                <p className="wrap-break-word font-semibold text-primary">{account.name}{account.id === currentUserId && <span className="ml-2 text-xs font-normal text-muted-foreground">Bạn</span>}</p>
                <p className="wrap-break-word text-xs text-muted-foreground">{account.email}</p>
              </div>
            </div>
            <Badge variant="secondary">{cmsRoleLabels[account.role]}</Badge>
            <Badge variant="outline" className={account.enabled && account.hasPassword ? "text-primary" : "text-muted-foreground"}>
              {!account.enabled ? "Tạm khóa" : account.hasPassword ? "Hoạt động" : "Chưa có mật khẩu"}
            </Badge>
            <Button type="button" size="sm" variant="outline" className="ml-auto" aria-label={`Sửa tài khoản ${account.name}`} onClick={() => open(account)}>
              <Pencil className="size-3.5" aria-hidden /> Sửa
            </Button>
          </li>
        ))}
      </ul>

      <Dialog.Root open={!!dialog} onOpenChange={(next) => { if (!next && !pending) setDialog(null); }}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-foreground/45" />
          <Dialog.Popup className="hef-admin-scope fixed inset-x-3 top-1/2 z-50 mx-auto max-h-[calc(100dvh-1.5rem)] max-w-xl -translate-y-1/2 overflow-y-auto rounded-xl border border-border bg-card p-4 shadow-xl sm:p-5">
            <div className="mb-4 flex items-start justify-between gap-3">
              <Dialog.Title className="font-serif text-xl font-bold text-primary">{editing ? "Sửa tài khoản" : "Tạo tài khoản"}</Dialog.Title>
              <Dialog.Close disabled={pending} className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label="Đóng"><X aria-hidden /></Dialog.Close>
            </div>
            {dialog && (
              <form onSubmit={submit} className="space-y-4">
                <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
                  <label className="grid gap-1.5 text-sm font-medium">Họ và tên
                    <Input name="name" autoComplete="off" required maxLength={150} defaultValue={editing?.name} className="h-10" />
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">Email đăng nhập
                    <Input name="email" type="email" autoComplete="off" required maxLength={191} defaultValue={editing?.email} className="h-10" />
                  </label>
                  <label className="grid gap-1.5 text-sm font-medium">Quyền tài khoản
                    <select name="role" className={selectClass} disabled={ownAccount} defaultValue={editing?.role ?? "MANAGER"}>
                      <option value="MANAGER">Manager — Chỉnh sửa website</option>
                      <option value="ADMIN">Admin — Toàn quyền quản trị</option>
                    </select>
                  </label>
                  {editing && (
                    <label className="grid gap-1.5 text-sm font-medium">Trạng thái
                      <select name="status" className={selectClass} disabled={ownAccount} defaultValue={editing.enabled ? "enabled" : "disabled"}>
                        <option value="enabled">Hoạt động</option>
                        <option value="disabled">Tạm khóa</option>
                      </select>
                    </label>
                  )}
                  <p className="col-span-full text-xs text-muted-foreground">
                    {editing ? "Điền mật khẩu mới nếu cần đặt lại. Mật khẩu mới cần ít nhất 14 ký tự." : "Mật khẩu cần ít nhất 14 ký tự."}
                  </p>
                  {(["password", "confirmPassword"] as const).map((name) => (
                    <label key={name} className="grid gap-1.5 text-sm font-medium">
                      {name === "confirmPassword" ? "Nhập lại mật khẩu" : editing ? "Mật khẩu mới" : "Mật khẩu"}
                      <Input name={name} type="password" autoComplete="new-password" minLength={14} maxLength={256} required={!editing} className="h-10" />
                    </label>
                  ))}
                </fieldset>
                {feedback && <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{feedback}</p>}
                <div className="flex justify-end gap-2 border-t border-border pt-3">
                  <Button type="button" variant="outline" disabled={pending} onClick={() => setDialog(null)}>Hủy</Button>
                  <Button type="submit" loading={pending}>{pending ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Tạo tài khoản"}</Button>
                </div>
              </form>
            )}
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
