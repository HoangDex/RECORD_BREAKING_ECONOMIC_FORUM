"use client";

import { useCallback, useContext, useEffect, useRef, useState, type ComponentProps } from "react";
import { ImagePlus, Video } from "lucide-react";
import JoditEditor from "jodit-react";
import { Button } from "@/components/ui/button";
import { LoadingStatus } from "@/components/ui/loading";
import { useOperationFeedback } from "@/components/ui/operation-feedback";
import { ImageUploadScope } from "@/features/media/components/image-field";
import { imageAccept } from "@/features/media/image-upload";
import { uploadCmsImage } from "@/features/media/upload-cms-image";
import { uploadCmsVideo } from "@/features/media/upload-cms-video";
import { videoAccept } from "@/features/media/video-upload";

type Editor = Parameters<NonNullable<ComponentProps<typeof JoditEditor>["editorRef"]>>[0];
type MediaKind = "image" | "video";

const config: ComponentProps<typeof JoditEditor>["config"] = {
  language: "vi",
  minHeight: 530,
  statusbar: false,
  toolbarAdaptive: false,
  buttons: [
    "paragraph",
    "|",
    "bold",
    "italic",
    "underline",
    "|",
    "ul",
    "ol",
    "link",
    "table",
    "|",
    "undo",
    "redo",
  ],
  askBeforePasteHTML: false,
  defaultActionOnPaste: "insert_clear_html",
};

export default function NewsJodit({
  initialHtml,
  onChange,
  disabled,
}: {
  initialHtml: string;
  onChange: (html: string | null) => void;
  disabled: boolean;
}) {
  const reportUpload = useContext(ImageUploadScope);
  const feedback = useOperationFeedback();
  const editor = useRef<Editor | null>(null);
  const baseline = useRef<string | undefined>(undefined);
  const selection = useRef<Range | null>(null);
  const controller = useRef<AbortController | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const [ready, setReady] = useState(false);
  const [uploading, setUploading] = useState<MediaKind>();
  const [error, setError] = useState<string>();

  const attachEditor = useCallback((instance: Editor) => {
    editor.current = instance;
    void instance.waitForReady().then(() => {
      if (editor.current !== instance || instance.isInDestruct) return;
      instance.editor.setAttribute("aria-label", "Soạn nội dung bài viết");
      baseline.current = instance.value;
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (ready) editor.current?.setReadOnly(disabled);
  }, [disabled, ready]);

  useEffect(
    () => () => {
      controller.current?.abort();
    },
    []
  );

  const updateContent = useCallback(
    (html: string) => {
      if (baseline.current !== undefined) onChange(html === baseline.current ? null : html);
    },
    [onChange]
  );

  function chooseFile(kind: MediaKind) {
    const instance = editor.current;
    if (!instance?.isReady || disabled || controller.current) return;
    selection.current = instance.s.range.cloneRange();
    (kind === "image" ? imageInput : videoInput).current?.click();
  }

  async function insertMedia(kind: MediaKind, file?: File) {
    const instance = editor.current;
    if (!file || !instance?.isReady || disabled || controller.current) return;
    const request = new AbortController();
    controller.current = request;
    setError(undefined);
    setUploading(kind);
    reportUpload(true);
    const operation = feedback?.begin(kind === "image" ? "Đang tải ảnh vào bài viết…" : "Đang tải video vào bài viết…");

    try {
      const url = await (kind === "image"
        ? uploadCmsImage(file, request.signal, operation?.progress)
        : uploadCmsVideo(file, request.signal, operation?.progress));
      if (request.signal.aborted || instance.isInDestruct) return;
      instance.s.focus();
      const range = selection.current;
      if (range && instance.editor.contains(range.commonAncestorContainer)) {
        range.collapse(false);
        instance.s.selectRange(range);
      } else {
        instance.s.setCursorIn(instance.editor, false);
      }

      if (kind === "image") {
        const image = instance.createInside.element("img");
        image.src = url;
        image.alt = file.name.replace(/\.[^.]+$/, "");
        instance.s.insertNode(image);
      } else {
        const video = instance.createInside.element("video");
        video.src = url;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        instance.s.insertNode(video);
      }
      updateContent(instance.value);
      operation?.success("Đã chèn tệp vào bài viết");
    } catch (cause) {
      if (!request.signal.aborted) {
        setError(cause instanceof Error ? cause.message : "Chưa tải được tệp. Hãy thử lại.");
        operation?.error("Tải tệp thất bại");
      }
    } finally {
      operation?.dismiss();
      controller.current = null;
      if (!request.signal.aborted) setUploading(undefined);
      reportUpload(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={imageInput}
          type="file"
          accept={imageAccept}
          aria-label="Tệp ảnh bài viết"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            void insertMedia("image", file);
          }}
        />
        <input
          ref={videoInput}
          type="file"
          accept={videoAccept}
          aria-label="Tệp video bài viết"
          hidden
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            event.currentTarget.value = "";
            void insertMedia("video", file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!ready || disabled || !!uploading}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => chooseFile("image")}
        >
          <ImagePlus className="size-4" aria-hidden /> Tải ảnh lên
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!ready || disabled || !!uploading}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => chooseFile("video")}
        >
          <Video className="size-4" aria-hidden /> Tải video lên
        </Button>
        {uploading && (
          <LoadingStatus label={uploading === "image" ? "Đang tải ảnh…" : "Đang tải video…"} />
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="min-w-0 [&_.jodit-wysiwyg_video]:max-w-full [&_.jodit-wysiwyg_video]:rounded-md [&_.jodit-wysiwyg_img]:max-w-full">
        <JoditEditor
          config={config}
          value={initialHtml}
          editorRef={attachEditor}
          onChange={updateContent}
        />
      </div>
    </div>
  );
}
