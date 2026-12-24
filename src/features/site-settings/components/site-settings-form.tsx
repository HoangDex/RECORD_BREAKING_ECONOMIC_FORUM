"use client";

import { useState, useTransition } from "react";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { Tabs } from "@base-ui/react/tabs";
import { IconPicker } from "@/components/icons/icon-picker";
import { useShowNavigationLoading } from "@/components/ui/navigation-loading";
import { Button } from "@/components/ui/button";
import {
  ImageField,
  ImageUploadScope,
  useImageUploadStatus,
} from "@/features/media/components/image-field";
import { Input } from "@/components/ui/input";
import { saveSiteSettingsAction } from "../actions/site-settings.actions";
import type { SiteLink, SiteSettings } from "../types/site-settings.types";
import { defaultLogoScale, logoScaleRange } from "../data/site-appearance";
import { SiteBrandStyle } from "./site-brand-style";

function TextField({
  label,
  value,
  onChange,
  type = "text",
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "tel";
  maxLength?: number;
}) {
  return (
    <label className="block min-w-0 space-y-1.5 text-sm font-medium">
      <span>{label}</span>
      <Input type={type} maxLength={maxLength} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function LinkFields({
  links,
  onChange,
  limit = 12,
}: {
  links: SiteLink[];
  onChange: (links: SiteLink[]) => void;
  limit?: number;
}) {
  const updateLink = (index: number, patch: Partial<SiteLink>) => {
    onChange(links.map((link, position) => (position === index ? { ...link, ...patch } : link)));
  };
  return (
    <div className="space-y-3">
      {links.map((link, index) => (
        <div
          key={index}
          className="grid items-end gap-3 rounded-lg border border-border bg-muted/25 p-3 sm:grid-cols-2"
        >
          <TextField
            label="Chữ hiển thị"
            value={link.title}
            onChange={(title) => updateLink(index, { title })}
          />
          <TextField
            label="Đường dẫn"
            value={link.href}
            onChange={(href) => updateLink(index, { href })}
          />
          <div className="col-span-full flex items-center gap-2">
            <IconPicker value={link.icon} onChange={(icon) => updateLink(index, { icon })} />
            <Button
              type="button"
              variant="ghost"
              aria-label={`Xóa liên kết ${index + 1}`}
              className="shrink-0 text-destructive"
              onClick={() => onChange(links.filter((_, position) => position !== index))}
            >
              Xóa
            </Button>
          </div>
        </div>
      ))}
      {links.length < limit && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onChange([...links, { title: "", href: "/" }])}
        >
          Thêm liên kết
        </Button>
      )}
    </div>
  );
}

export function SiteSettingsForm({
  initial,
  initialRevision,
}: {
  initial: SiteSettings;
  initialRevision: string | null;
}) {
  const showNavigationLoading = useShowNavigationLoading();
  const [settings, setSettings] = useState(initial);
  const [revision, setRevision] = useState(initialRevision);
  const [conflict, setConflict] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const [pending, startTransition] = useTransition();
  const operations = useOperationFeedback();
  const { uploading, reportUpload } = useImageUploadStatus();
  const updateBrand = (patch: Partial<SiteSettings["brand"]>) => {
    setSettings((current) => ({ ...current, brand: { ...current.brand, ...patch } }));
  };
  const updateMetadata = (patch: Partial<SiteSettings["metadata"]>) => {
    setSettings((current) => ({ ...current, metadata: { ...current.metadata, ...patch } }));
  };
  const updateFooter = (patch: Partial<SiteSettings["footer"]>) => {
    setSettings((current) => ({ ...current, footer: { ...current.footer, ...patch } }));
  };
  const updateGroup = (index: number, patch: Partial<SiteSettings["footer"]["groups"][number]>) => {
    updateFooter({
      groups: settings.footer.groups.map((group, position) =>
        position === index ? { ...group, ...patch } : group
      ),
    });
  };
  const panel = "space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5";
  const heading = "text-lg font-bold text-brand-primary-text";
  const tabClass =
    "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring data-active:bg-primary data-active:text-primary-foreground";

  return (
    <form
      className="max-w-6xl space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || uploading) return;
        setNotice(undefined);
        startTransition(async () => {
          const operation = operations?.begin("Đang lưu cấu hình website…");
          try {
            const result = await saveSiteSettingsAction(settings, revision);
            if (result.success) operation?.success("Đã cập nhật cấu hình website");
            else operation?.error("Lưu cấu hình thất bại");
            setConflict(Boolean(result.conflict));
            if (result.success && result.data) {
              setSettings(result.data.settings);
              setRevision(result.data.revision);
            }
            setNotice({
              error: !result.success,
              text: result.success ? "Đã lưu thay đổi" : (result.error ?? "Chưa lưu được thay đổi"),
            });
          } catch {
            operation?.error("Lưu cấu hình thất bại");
            setNotice({ error: true, text: "Chưa lưu được thay đổi. Hãy kiểm tra kết nối và thử lại." });
          }
        });
      }}
    >
      {conflict && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted p-3 text-sm">
          <Button type="button" size="sm" variant="outline" onClick={() => window.open(window.location.href, "_blank", "noopener")}>
            Mở cấu hình mới nhất ở tab khác
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => {
            if (window.confirm("Tải cấu hình mới nhất và bỏ thay đổi trong biểu mẫu này?")) window.location.reload();
          }}>
            Tải lại cấu hình
          </Button>
        </div>
      )}
      <fieldset className="min-w-0" disabled={pending || uploading}>
        <Tabs.Root defaultValue="brand" onValueChange={() => showNavigationLoading?.()} className="space-y-4">
          <Tabs.List
            aria-label="Cài đặt website"
            className="flex flex-wrap gap-1 rounded-lg border border-border bg-card p-1"
          >
            <Tabs.Tab value="brand" className={tabClass}>
              Thương hiệu
            </Tabs.Tab>
            <Tabs.Tab value="metadata" className={tabClass}>
              Thông tin chia sẻ
            </Tabs.Tab>
            <Tabs.Tab value="navigation" className={tabClass}>
              Menu
            </Tabs.Tab>
            <Tabs.Tab value="update-toast" className={tabClass}>
              Thông báo cập nhật
            </Tabs.Tab>
            <Tabs.Tab value="footer" className={tabClass}>
              Chân trang
            </Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="update-toast">
            <section className={panel}>
              <h2 className={heading}>Thông báo khi website tự cập nhật</h2>
              <p className="text-sm text-muted-foreground">Thông báo xuất hiện cho người đang xem website khi có nội dung mới.</p>
              <label className="flex items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={settings.updateToast.enabled}
                  onChange={(event) => {
                    const enabled = event.target.checked;
                    setSettings((current) => ({ ...current, updateToast: { ...current.updateToast, enabled } }));
                  }} />
                Hiện thông báo trên website
              </label>
              <label className="block space-y-1 text-sm font-medium">
                <span>Tiêu đề thông báo</span>
                <Input value={settings.updateToast.title} maxLength={100} required
                  onChange={(event) => {
                    const title = event.target.value;
                    setSettings((current) => ({ ...current, updateToast: { ...current.updateToast, title } }));
                  }} />
              </label>
              <label className="block space-y-1 text-sm font-medium">
                <span>Nội dung thông báo</span>
                <Input value={settings.updateToast.message} maxLength={240}
                  onChange={(event) => {
                    const message = event.target.value;
                    setSettings((current) => ({ ...current, updateToast: { ...current.updateToast, message } }));
                  }} />
              </label>
            </section>
          </Tabs.Panel>
          <Tabs.Panel value="brand">
            <SiteBrandStyle
              appearance={settings.appearance}
              brand={settings.brand}
              onChange={(patch) =>
                setSettings((current) => ({
                  ...current,
                  appearance: { ...current.appearance, ...patch },
                }))
              }
            >
              <section className={panel}>
                <h2 className={heading}>Logo và tên website</h2>
                <label className="block space-y-1.5 text-sm font-medium">
                  <span>Kiểu logo</span>
                  <select
                    className="h-10 w-full rounded-lg border border-input bg-card px-2"
                    value={settings.brand.logoMode}
                    onChange={(event) => updateBrand({ logoMode: event.target.value === "wordmark" ? "wordmark" : "icon" })}
                  >
                    <option value="icon">Ảnh biểu tượng + tên website</option>
                    <option value="wordmark">Ảnh logo có sẵn chữ</option>
                  </select>
                </label>
                {settings.brand.logoMode === "wordmark" && (
                  <p className="text-sm text-muted-foreground">Ảnh thay cả khối logo trên website, trang quản trị và đăng nhập.</p>
                )}
                <div className="rounded-lg border border-border p-3">
                  <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
                    <span>Kích cỡ logo</span>
                    <span aria-hidden="true" className="font-semibold text-primary">{settings.brand.logoScale}%</span>
                    <input
                      type="range"
                      min={logoScaleRange.min}
                      max={logoScaleRange.max}
                      step={logoScaleRange.step}
                      value={settings.brand.logoScale}
                      aria-valuetext={`${settings.brand.logoScale}%`}
                      onChange={(event) => updateBrand({ logoScale: event.target.valueAsNumber })}
                      className="w-full accent-primary"
                    />
                  </label>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground">Tăng để thu bớt lề trống quanh ảnh. Giảm nếu ảnh bị cắt mép.</p>
                    <Button type="button" variant="ghost" size="xs" onClick={() => updateBrand({ logoScale: defaultLogoScale })}>Về kích cỡ mặc định</Button>
                  </div>
                </div>
                <div className="rounded-lg border border-border p-3">
                  <label className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
                    Kích cỡ logo gọn trong CMS
                    <span aria-hidden="true">{settings.brand.compactLogoScale ?? settings.brand.logoScale}%</span>
                    <input
                      type="range"
                      className="w-full accent-primary"
                      min={logoScaleRange.min}
                      max={logoScaleRange.max}
                      step={logoScaleRange.step}
                      value={settings.brand.compactLogoScale ?? settings.brand.logoScale}
                      onChange={(event) => updateBrand({ compactLogoScale: event.target.valueAsNumber })}
                    />
                  </label>
                  <Button type="button" variant="ghost" size="xs" onClick={() => updateBrand({ compactLogoScale: null })}>
                    Dùng kích cỡ logo chung
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    label="Tên hiển thị"
                    value={settings.brand.title}
                    onChange={(title) => updateBrand({ title })}
                  />
                  <TextField
                    label="Tên tiếng Việt / tên phụ"
                    value={settings.brand.subtitle}
                    onChange={(subtitle) => updateBrand({ subtitle })}
                  />
                  <ImageUploadScope.Provider value={reportUpload}>
                    <ImageField
                      label="Logo website"
                      value={settings.brand.logoUrl}
                      onChange={(logoUrl) => updateBrand({ logoUrl })}
                    />
                  </ImageUploadScope.Provider>
                  <TextField
                    label="Tên viết tắt"
                    value={settings.brand.shortName}
                    maxLength={16}
                    onChange={(shortName) => updateBrand({ shortName })}
                  />
                  <ImageUploadScope.Provider value={reportUpload}>
                    <ImageField
                      label="Biểu tượng tab và CMS"
                      value={settings.brand.iconUrl}
                      onChange={(iconUrl) => updateBrand({ iconUrl })}
                    />
                  </ImageUploadScope.Provider>
                  <TextField
                    label="Khẩu hiệu"
                    value={settings.brand.slogan}
                    onChange={(slogan) => updateBrand({ slogan })}
                  />
                </div>
                <p className="text-sm text-muted-foreground">Để trống ô ảnh để dùng logo REF mặc định theo kiểu đã chọn.</p>
              </section>
            </SiteBrandStyle>
          </Tabs.Panel>

          <Tabs.Panel value="metadata" className={panel}>
            <h2 className={heading}>Thông tin mặc định khi tìm kiếm và chia sẻ</h2>
            <p className="text-sm text-muted-foreground">Có thể đặt tiêu đề, mô tả và ảnh riêng trong từng trang.</p>
            <TextField
              label="Tiêu đề mặc định"
              value={settings.metadata.title}
              onChange={(title) => updateMetadata({ title })}
              maxLength={100}
            />
            <label className="block space-y-1.5 text-sm font-medium">
              <span>Mô tả mặc định</span>
              <textarea
                className="w-full rounded-lg border border-input bg-card p-3"
                rows={3}
                maxLength={300}
                value={settings.metadata.description}
                onChange={(event) => updateMetadata({ description: event.target.value })}
              />
            </label>
            <ImageUploadScope.Provider value={reportUpload}>
              <ImageField label="Ảnh chia sẻ mặc định" value={settings.metadata.shareImage} onChange={(shareImage) => updateMetadata({ shareImage })} />
            </ImageUploadScope.Provider>
          </Tabs.Panel>

          <Tabs.Panel value="navigation" className={panel}>
            <h2 className={heading}>Menu và nút đầu trang</h2>
            <LinkFields
              links={settings.navigation}
              onChange={(navigation) => setSettings((current) => ({ ...current, navigation }))}
            />
            <h3 className="text-sm font-semibold">Nút đăng ký</h3>
            <LinkFields
              limit={1}
              links={settings.headerCta ? [settings.headerCta] : []}
              onChange={(links) =>
                setSettings((current) => ({ ...current, headerCta: links[0] ?? null }))
              }
            />
          </Tabs.Panel>

          <Tabs.Panel value="footer" className={panel}>
            <h2 className={heading}>Chân trang</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Mô tả"
                value={settings.footer.description}
                onChange={(description) => updateFooter({ description })}
              />
              <TextField
                label="Địa chỉ"
                value={settings.footer.address}
                onChange={(address) => updateFooter({ address })}
              />
              <TextField
                label="Email"
                type="email"
                value={settings.footer.email}
                onChange={(email) => updateFooter({ email })}
              />
              <TextField
                label="Điện thoại"
                type="tel"
                value={settings.footer.phone}
                onChange={(phone) => updateFooter({ phone })}
              />
              <TextField
                label="Bản quyền"
                value={settings.footer.copyright}
                onChange={(copyright) => updateFooter({ copyright })}
              />
            </div>
            {settings.footer.groups.map((group, index) => (
              <div key={index} className="space-y-3 rounded-lg border border-border p-4">
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <TextField
                      label="Tiêu đề nhóm"
                      value={group.title}
                      onChange={(title) => updateGroup(index, { title })}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      updateFooter({
                        groups: settings.footer.groups.filter((_, position) => position !== index),
                      })
                    }
                  >
                    Xóa nhóm
                  </Button>
                </div>
                <LinkFields
                  links={group.links}
                  onChange={(links) => updateGroup(index, { links })}
                />
              </div>
            ))}
            {settings.footer.groups.length < 6 && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  updateFooter({ groups: [...settings.footer.groups, { title: "", links: [] }] })
                }
              >
                Thêm nhóm liên kết
              </Button>
            )}
          </Tabs.Panel>
        </Tabs.Root>
      </fieldset>
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-3">
        <Button type="submit" loading={pending || uploading}>
          {uploading ? "Đang tải ảnh…" : pending ? "Đang lưu…" : "Lưu cấu hình"}
        </Button>
        {notice && (
          <p
            className={
              notice.error ? "text-sm text-destructive" : "text-sm text-brand-primary-text"
            }
            role={notice.error ? "alert" : "status"}
          >
            {notice.text}
          </p>
        )}
      </div>
    </form>
  );
}
