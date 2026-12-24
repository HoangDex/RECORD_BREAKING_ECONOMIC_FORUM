"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { uploadCmsVideo } from "../upload-cms-video";
import { videoAccept } from "../video-upload";
import { ImageUploadScope } from "./image-field";

export function VideoField({ value, onChange }: { value: string; onChange: (url: string) => void }) {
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
    const operation = feedback?.begin("Đang tải video…");
    try {
      const url = await uploadCmsVideo(file, controller.signal, operation?.progress);
      if (!controller.signal.aborted) {
        onChange(url);
        operation?.success("Đã tải video lên");
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        const message = cause instanceof Error ? cause.message : "Chưa tải được video.";
        setError(message);
        operation?.error("Tải video thất bại");
      }
    } finally {
      if (controller.signal.aborted) operation?.dismiss();
      request.current = null;
      reportUpload(false);
      if (!controller.signal.aborted) setUploading(false);
    }
  }

  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-3">
      <label className="grid gap-1.5 text-sm font-medium">
        Đường dẫn video giới thiệu
        <Input value={value} placeholder="Hoặc dán đường dẫn tệp video" onChange={(event) => onChange(event.target.value)} />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={input} hidden type="file" accept={videoAccept} aria-label="Chọn tệp video giới thiệu"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            if (file) void upload(file);
          }}
        />
        <Button type="button" size="sm" variant="outline" loading={uploading} onClick={() => input.current?.click()}>
          <Video aria-hidden /> {uploading ? "Đang tải video…" : value ? "Đổi video" : "Tải video lên"}
        </Button>
        {value && <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}><Trash2 aria-hidden /> Gỡ video</Button>}
        <span className="text-xs text-muted-foreground">MP4 hoặc WebM, tối đa 50 MB</span>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
