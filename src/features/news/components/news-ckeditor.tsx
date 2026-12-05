"use client";

import { useContext, useRef } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  BlockQuote, Bold, ClassicEditor, Essentials, FileRepository, Heading, Image,
  ImageCaption, ImageTextAlternative, ImageToolbar, ImageUpload, Italic, Link, List,
  Paragraph, Table, TableToolbar, type Editor,
} from "ckeditor5";
import vietnamese from "ckeditor5/translations/vi.js";
import "ckeditor5/ckeditor5.css";
import { ImageUploadScope } from "@/features/media/components/image-field";
import { uploadCmsImage } from "@/features/media/upload-cms-image";
import { imageFormats } from "@/features/media/image-upload";

export default function NewsCkeditor({ initialHtml, licenseKey, onChange, disabled }: {
  initialHtml: string;
  licenseKey: string;
  onChange: (html: string | null) => void;
  disabled: boolean;
}) {
  const reportUpload = useContext(ImageUploadScope);
  const original = useRef<string>(undefined);

  function attachUpload(editor: Editor) {
    editor.plugins.get(FileRepository).createUploadAdapter = (loader) => {
      const controller = new AbortController();
      return {
        async upload() {
          reportUpload(true);
          try {
            const file = await loader.file;
            if (!file) throw new Error("Hãy chọn ảnh cần chèn.");
            return { default: await uploadCmsImage(file, controller.signal) };
          } catch (cause) {
            return Promise.reject(cause instanceof Error ? cause.message : "Chưa tải được ảnh. Hãy thử lại.");
          } finally {
            reportUpload(false);
          }
        },
        abort() { controller.abort(); },
      };
    };
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-card text-foreground [&_.ck-content]:min-h-80 [&_.ck-content]:max-h-[55dvh] [&_.ck-content]:overflow-y-auto">
      <CKEditor
        editor={ClassicEditor}
        data={initialHtml}
        disabled={disabled}
        config={{
          licenseKey,
          language: "vi",
          translations: [vietnamese],
          plugins: [Essentials, Paragraph, Heading, Bold, Italic, Link, List, BlockQuote, Image, ImageUpload, ImageToolbar, ImageCaption, ImageTextAlternative, Table, TableToolbar],
          extraPlugins: [attachUpload],
          toolbar: ["heading", "|", "bold", "italic", "link", "|", "bulletedList", "numberedList", "blockQuote", "|", "uploadImage", "insertTable", "|", "undo", "redo"],
          image: { toolbar: ["toggleImageCaption", "imageTextAlternative"], upload: { types: Object.keys(imageFormats).map((type) => type.slice(6)) } },
          table: { contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"] },
        }}
        onReady={(editor) => { original.current ??= editor.getData(); }}
        onChange={(_, editor) => {
          const data = editor.getData();
          onChange(data === original.current ? null : data);
        }}
      />
    </div>
  );
}
