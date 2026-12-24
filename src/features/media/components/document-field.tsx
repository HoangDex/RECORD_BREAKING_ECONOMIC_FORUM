"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { FileUp, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import type { CardItem } from "@/features/pages/types/page.types";
import { documentAccept } from "../document-upload";
import { uploadCmsDocument } from "../upload-cms-document";
import { ImageUploadScope } from "./image-field";

export function DocumentField({ value, onChange }: {
  value: string;
  onChange: (patch: Pick<CardItem, "href" | "badge" | "subBadge">) => void;
}) {
  const reportUpload = useContext(ImageUploadScope);
  const feedback = useOperationFeedback();
  const input = useRef<HTMLInputElement>(null);
  const request = useRef<AbortController | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => request.current?.abort(), []);

  async function upload(file: File) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setError("");
    setUploading(true);
    reportUpload(true);
    const operation = feedback?.begin("Đang tải tài liệu…");
    try {
      const document = await uploadCmsDocument(file, controller.signal, operation?.progress);
      if (!controller.signal.aborted) {
        onChange(document);
        operation?.success("Đã tải tài liệu lên");
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const message = cause instanceof Error ? cause.message : "Chưa tải được tài liệu.";
        setError(message);
        operation?.error("Tải tài liệu thất bại");
      }
    } finally {
      if (controller.signal.aborted) operation?.dismiss();
      request.current = null;
      reportUpload(false);
      if (!controller.signal.aborted) setUploading(false);
    }
  }

  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <label className="grid gap-1.5 text-sm font-medium">
        Đường dẫn tải tài liệu
        <Input value={value} placeholder="Hoặc dán đường dẫn tệp đã có" onChange={(event) => onChange({ href: event.target.value })} />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input hidden ref={input} type="file" accept={documentAccept} aria-label="Chọn tệp tài liệu" onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) void upload(file);
        }} />
        <Button type="button" size="sm" variant="outline" loading={uploading} onClick={() => input.current?.click()}>
          <FileUp aria-hidden /> {uploading ? "Đang tải tài liệu…" : value ? "Đổi tệp tài liệu" : "Tải tệp lên"}
        </Button>
        {value && <Button type="button" size="sm" variant="ghost" onClick={() => onChange({ href: "", subBadge: "" })}><Trash2 aria-hidden /> Gỡ tệp</Button>}
        <span className="text-xs text-muted-foreground">PDF hoặc DOCX, tối đa 50 MB</span>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
