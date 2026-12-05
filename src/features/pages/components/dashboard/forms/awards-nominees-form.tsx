"use client";

import { ImageField } from "@/features/media/components/image-field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { AwardNominee } from "@/features/awards/types/awards.types";

interface AwardsNomineesFormProps {
  propsData: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
}

export function AwardsNomineesForm({ propsData, onChange }: AwardsNomineesFormProps) {
  const cards = Array.isArray(propsData.cards) ? (propsData.cards as AwardNominee[]) : [];
  const updateCard = (index: number, changes: Partial<AwardNominee>) =>
    onChange(
      "cards",
      cards.map((card, i) => (index === i ? { ...card, ...changes } : card))
    );

  return (
    <div className="space-y-4">
      <label className="block space-y-1 text-sm">
        <span>Giới thiệu danh sách</span>
        <Input
          value={String(propsData.description || "")}
          onChange={(event) => onChange("description", event.target.value)}
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={propsData.isIllustrative === true}
          onChange={(event) => onChange("isIllustrative", event.target.checked)}
        />
        Đánh dấu là danh sách minh họa
      </label>

      {cards.map((card, index) => (
        <fieldset key={index} className="space-y-3 rounded-xl border border-border p-4">
          <legend className="px-1 text-sm font-semibold">Hồ sơ {index + 1}</legend>
          <label className="block space-y-1 text-sm">
            <span>Loại đề cử</span>
            <select
              value={card.badge}
              onChange={(event) =>
                updateCard(index, {
                  badge: event.target.value === "Cá nhân" ? "Cá nhân" : "Tập thể",
                })
              }
              className="block h-8 w-full rounded-lg border border-border bg-background px-2"
            >
              <option>Cá nhân</option>
              <option>Tập thể</option>
            </select>
          </label>
          {(
            [
              ["title", "Tên cá nhân hoặc tập thể"],
              ["subtitle", "Hạng mục đề cử"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block space-y-1 text-sm">
              <span>{label}</span>
              <Input
                value={card[key]}
                onChange={(event) => updateCard(index, { [key]: event.target.value })}
              />
            </label>
          ))}
          <ImageField label="Ảnh đề cử" value={card.imageUrl} onChange={(imageUrl) => updateCard(index, { imageUrl })} />
          <label className="block space-y-1 text-sm">
            <span>Thông tin giới thiệu</span>
            <textarea
              rows={3}
              value={card.description}
              onChange={(event) => updateCard(index, { description: event.target.value })}
              className="block w-full rounded-lg border border-border p-2"
            />
          </label>
          <Button
            type="button"
            variant="ghost"
            onClick={() =>
              onChange(
                "cards",
                cards.filter((_, i) => i !== index)
              )
            }
          >
            Xóa hồ sơ
          </Button>
        </fieldset>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={() =>
          onChange("cards", [
            ...cards,
            { badge: "Tập thể", title: "", imageUrl: "", subtitle: "", description: "" },
          ])
        }
      >
        Thêm hồ sơ đề cử
      </Button>
    </div>
  );
}
