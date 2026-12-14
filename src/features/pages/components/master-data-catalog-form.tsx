"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import { ImageField, ImageGalleryField } from "@/features/media/components/image-field";
import { NewsArticleField } from "@/features/news/components/news-article-field";
import { cn } from "@/lib/utils";
import type { CatalogField } from "./master-data-catalog-config";

function readValue(field: CatalogField, form?: FormData) {
  if (field.type === "checkbox") return form ? form.has(field.name) : !!field.value;
  if (field.type === "checks") return form ? form.getAll(field.name).map(String) : field.value ?? [];
  if (field.type === "lines" || field.type === "gallery") {
    const lines = form ? String(form.get(field.name) ?? "").split(/\r?\n/) : field.value;
    return Array.isArray(lines) ? lines.map((line) => line.trim()).filter(Boolean) : [];
  }
  const value = String((form ? form.get(field.name) : field.value) ?? "");
  const text = field.type === "textarea" || field.type === "article" ? value : value.trim();
  if (field.type === "number") return text ? Number(text) : undefined;
  if (field.type === "datetime-local") return text ? `${text}+07:00` : undefined;
  if (field.name === "slug") return text || undefined;
  return text;
}

export function formValues(fields: CatalogField[], form: FormData, editing: boolean) {
  return Object.fromEntries(fields.flatMap((field) => {
    const value = readValue(field, form);
    if (value === undefined || (!editing && value === "" && !field.required)) return [];
    if (editing && JSON.stringify(value) === JSON.stringify(readValue(field))) return [];
    return [[field.name, value]];
  }));
}

const formControl = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring";

export function CatalogInput({ field, pending }: { field: CatalogField; pending: boolean }) {
  const value = String(field.value ?? "");
  const [image, setImage] = useState(value);
  const isLong = field.type === "textarea" || field.type === "lines";

  if (field.type === "article") {
    return <NewsArticleField name={field.name} label={field.label} value={value} initialHtml={field.editorHtml ?? ""} disabled={pending} />;
  }

  if (field.type === "image") {
    return (
      <div className="sm:col-span-2">
        <ImageField name={field.name} label={field.label} value={image} onChange={setImage} required={field.required} />
      </div>
    );
  }
  if (field.type === "gallery") {
    return <ImageGalleryField name={field.name} label={field.label} initial={Array.isArray(field.value) ? field.value : []} />;
  }

  if (field.type === "checks") {
    const selected = Array.isArray(field.value) ? field.value : [];
    return (
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">{field.label}</legend>
        {field.options?.length ? (
          <div className="grid max-h-48 gap-2 overflow-auto rounded-lg border border-border bg-background p-3 sm:grid-cols-2">
            {field.options.map((option) => (
              <label key={option.id} className="flex items-center gap-2 text-xs">
                <input name={field.name} type="checkbox" value={option.id} defaultChecked={selected.includes(option.id)} className="accent-primary" />
                {option.avatarUrl && <ContentThumbnail url={option.avatarUrl} className="size-8" sizes="32px" />}
                <span>{option.name}</span>
              </label>
            ))}
          </div>
        ) : <p className="text-xs text-muted-foreground">Chưa có mục nào để chọn.</p>}
      </fieldset>
    );
  }

  if (field.type === "checkbox") {
    return (
      <label className="flex items-center gap-2 self-end py-2 text-sm font-medium">
        <input name={field.name} type="checkbox" defaultChecked={!!field.value} className="size-4 accent-primary" />
        {field.label}
      </label>
    );
  }

  return (
    <label className={cn("grid gap-1.5 text-sm font-medium", isLong && "sm:col-span-2")}>
      <span>{field.label}</span>
      {field.type === "select" ? (
        <select name={field.name} defaultValue={value} required={field.required} className={formControl}>
          <option value="">{field.emptyLabel ?? `Chọn ${field.label.toLowerCase()}`}</option>
          {field.options?.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
        </select>
      ) : isLong ? (
        <textarea
          name={field.name}
          rows={field.name === "content" ? 10 : 3}
          required={field.required}
          defaultValue={Array.isArray(field.value) ? field.value.join("\n") : value}
          className={formControl}
        />
      ) : (
        <Input name={field.name} type={field.type ?? "text"} min={field.min} required={field.required} defaultValue={value} className="h-10 bg-background" />
      )}
    </label>
  );
}
