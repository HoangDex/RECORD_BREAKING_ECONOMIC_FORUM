"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { imageAccept } from "../image-upload";
import { uploadCmsImage } from "../upload-cms-image";
import { ContentThumbnail } from "./content-thumbnail";

export const ImageUploadScope = createContext<(uploading: boolean) => void>(() => {});

export function useImageUploadStatus() {
  const [activeUploads, setActiveUploads] = useState(0);
  const reportUpload = useCallback((started: boolean) => {
    setActiveUploads((count) => count + (started ? 1 : -1));
  }, []);
  return { uploading: activeUploads > 0, reportUpload };
}

function UploadButton({ label, onUpload }: { label: string; onUpload: (url: string) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const reportUpload = useContext(ImageUploadScope);
  const feedback = useOperationFeedback();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string>();

  async function upload(file: File) {
    setError(undefined);
    reportUpload(true);
    setUploading(true);
    const operation = feedback?.begin("Đang tải ảnh…");
    try {
      onUpload(await uploadCmsImage(file, undefined, operation?.progress));
      operation?.success("Đã tải ảnh lên");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Chưa tải được ảnh. Hãy thử lại.");
      operation?.error("Tải ảnh thất bại");
    } finally {
      reportUpload(false);
      setUploading(false);
    }
  }

  return (
    <div className="space-y-1">
      <input
        ref={fileInput}
        type="file"
        accept={imageAccept}
        hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void upload(file);
        }}
      />
      <Button type="button" variant="outline" size="sm" loading={uploading} onClick={() => fileInput.current?.click()}>
        <ImagePlus className="size-4" aria-hidden />
        {uploading ? "Đang tải ảnh…" : label}
      </Button>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

export function ImageField({ label, name, value, required, onChange, onRemove }: {
  label: string;
  name?: string;
  value: string;
  required?: boolean;
  onChange: (value: string) => void;
  onRemove?: () => void;
}) {
  return (
    <div className="min-w-0 space-y-3 rounded-lg border border-border bg-card p-3">
      <p className="text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <ContentThumbnail url={value} alt="Ảnh hiện tại" className="h-16 w-24" contain />
        <div className="flex flex-wrap items-start gap-1">
          <UploadButton label={value ? "Đổi ảnh" : "Thêm ảnh"} onUpload={onChange} />
          {(value || onRemove) && (
            <Button type="button" variant="ghost" size="sm" onClick={onRemove ?? (() => onChange(""))} className="text-destructive">
              <Trash2 className="size-4" aria-hidden />
              Xóa ảnh
            </Button>
          )}
        </div>
      </div>
      <Input name={name} aria-label={label} placeholder="Hoặc dán đường dẫn ảnh" value={value} required={required} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

export function ImageGalleryField({ label, name, initial }: { label: string; name: string; initial: string[] }) {
  const [images, setImages] = useState(initial);

  return (
    <fieldset className="space-y-2 sm:col-span-2">
      <legend className="mb-1 text-sm font-semibold">{label}</legend>
      <input type="hidden" name={name} value={images.join("\n")} />
      <div className="grid gap-2 sm:grid-cols-2">
        {images.map((image, index) => (
          <ImageField
            key={index}
            label={`Ảnh ${index + 1}`}
            value={image}
            onChange={(url) => setImages((current) => current.map((item, position) => position === index ? url : item))}
            onRemove={() => setImages((current) => current.filter((_, position) => position !== index))}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <UploadButton label="Thêm ảnh vào thư viện" onUpload={(url) => setImages((current) => [...current, url])} />
        <Button type="button" variant="ghost" size="sm" onClick={() => setImages((current) => [...current, ""])}>Dán đường dẫn ảnh</Button>
      </div>
    </fieldset>
  );
}
