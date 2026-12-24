"use client";

import { ContentThumbnail } from "@/features/media/components/content-thumbnail";

type SpeakerOption = {
  id: string;
  label: string;
  aliases?: string[];
  image?: { url?: string | null };
};

export function SpeakerOrder({ options, visibleIds, order, onChange }: {
  options: SpeakerOption[];
  visibleIds: string[];
  order: string[];
  onChange: (ids: string[]) => void;
}) {
  const visible = new Map(options.filter(({ id, aliases }) =>
    visibleIds.some((value) => id === value || aliases?.includes(value))
  ).map((option) => [option.id, option]));
  const rows = [...new Set([...order, ...visible.keys()])].flatMap((id) => visible.get(id) ?? []);
  if (!rows.length) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-semibold">Thứ tự diễn giả trên website</h4>
      <p className="text-xs text-muted-foreground">Chọn số để chuyển diễn giả đến vị trí mới, sau đó lưu thay đổi.</p>
      <ol aria-label="Thứ tự diễn giả" className="max-h-88 space-y-2 overflow-y-auto pr-1">
        {rows.map(({ id, label, image }, index) => (
          <li key={id} className="flex items-center gap-3 rounded-lg border border-border bg-card p-2">
            <select value={index + 1} aria-label={"Vị trí của " + label}
              className="h-9 min-w-14 rounded-lg border border-input bg-background px-2 text-sm font-semibold tabular-nums"
              onChange={(event) => {
                const ids = rows.map((row) => row.id);
                ids.splice(index, 1);
                ids.splice(Number(event.target.value) - 1, 0, id);
                onChange(ids);
              }}>
              {rows.map((_, position) => <option key={position} value={position + 1}>{String(position + 1).padStart(2, "0")}</option>)}
            </select>
            {image?.url && <ContentThumbnail url={image.url} className="h-10 w-9" sizes="36px" />}
            <span className="min-w-0 wrap-anywhere text-sm font-medium">{label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
