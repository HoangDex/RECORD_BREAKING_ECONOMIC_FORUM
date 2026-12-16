"use client";

import { useEffect, useState } from "react";
import Link from "@/components/ui/app-link";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import { fallbackPersons } from "@/features/about/data/about-fallback.data";
import type { MasterDataSpeaker } from "../../../types/master-data.types";
import { personnelLeadTitles, type PersonnelRoles, type PersonnelSection } from "@/features/about/data/personnel-roles";

type PersonChoice = {
  id: string;
  label: string;
  detail?: string;
  image?: { url?: string | null };
  aliases?: string[];
};

const selectClass = "h-10 w-full rounded-lg border border-input bg-card px-2 text-sm";

type PersonnelCatalog = {
  speakers: MasterDataSpeaker[];
  personnelDefaults: Record<PersonnelSection, PersonnelRoles>;
};

function personChoices(section: PersonnelSection, speakers: MasterDataSpeaker[]): PersonChoice[] {
  const fallbacks = fallbackPersons.filter((person) =>
    person.isApproved && (section === "council" ? person.councilRole : person.executiveRole)
  );
  const byName = new Map(fallbacks.map((person) => [person.fullName.toLocaleLowerCase("vi"), person]));
  const options = speakers.map((speaker) => {
    const name = speaker.name.toLocaleLowerCase("vi");
    const fallback = byName.get(name);
    byName.delete(name);
    return {
      id: speaker.id,
      label: speaker.name,
      detail: speaker.title,
      image: { url: speaker.avatarUrl },
      aliases: [speaker.slug, "spk_" + speaker.id, "exec_" + speaker.id, ...(fallback ? [fallback.id] : [])],
    };
  });

  return [
    ...options,
    ...Array.from(byName.values(), (person) => ({
      id: person.id, label: person.fullName, detail: person.positionTitle, image: { url: person.avatarUrl },
    })),
  ];
}

export function PersonnelRolesForm({ section, value, onChange }: {
  section: PersonnelSection;
  value?: PersonnelRoles | null;
  onChange: (roles: PersonnelRoles) => void;
}) {
  const [catalog, setCatalog] = useState<PersonnelCatalog>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/catalog?include=about-personnel", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Personnel catalog unavailable");
        return response.json();
      })
      .then(({ data }: { data?: PersonnelCatalog }) => {
        if (!Array.isArray(data?.speakers) || !data.personnelDefaults?.council || !data.personnelDefaults.executive) {
          throw new Error("Invalid personnel catalog");
        }
        if (!controller.signal.aborted) setCatalog(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  if (error) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <p role="alert" className="text-sm text-muted-foreground">Chưa tải được danh sách nhân sự.</p>
        <Button type="button" size="sm" variant="outline" onClick={() => {
          setError(false);
          setAttempt((previous) => previous + 1);
        }}>Thử lại</Button>
      </div>
    );
  }
  if (!catalog) return <p role="status" className="text-sm text-muted-foreground">Đang tải danh sách nhân sự…</p>;

  const options = personChoices(section, catalog.speakers);
  const initial = catalog.personnelDefaults[section];
  const byId = new Map(options.flatMap((person) => [person.id, ...(person.aliases ?? [])].map((id) => [id, person] as const)));
  const source = value ?? initial;
  const leaderTitle = source.leaderTitle ?? personnelLeadTitles[section];
  const leaderId = source.leaderId ? byId.get(source.leaderId)?.id ?? source.leaderId : null;
  const assigned = new Set(leaderId ? [leaderId] : []);
  const groups = source.groups.map((group) => ({
    ...group,
    memberIds: group.memberIds.flatMap((id) => {
      const personId = byId.get(id)?.id ?? id;
      if (assigned.has(personId)) return [];
      assigned.add(personId);
      return [personId];
    }),
  }));

  const currentRoles = { leaderId, leaderTitle, groups };

  function renderPersonOptions(currentId?: string | null) {
    return options.map(({ id, label }) => {
      const unavailable = id !== currentId && assigned.has(id);
      return (
        <option key={id} value={id} disabled={unavailable} className={unavailable ? "text-muted-foreground" : undefined}>
          {unavailable ? label + " (Đã phân vai)" : label}
        </option>
      );
    });
  }

  function assignPerson(id: string, groupId?: string) {
    if (id && (!byId.has(id) || assigned.has(id))) return;
    if (!groupId) {
      onChange({ ...currentRoles, leaderId: id || null });
    } else if (id) {
      onChange({
        ...currentRoles,
        groups: groups.map((group) => group.id === groupId
          ? { ...group, memberIds: [...group.memberIds, id] }
          : group),
      });
    }
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3 rounded-xl border border-primary/25 bg-primary/5 p-3">
        <label className="grid gap-2 text-sm font-semibold">
          Tên vai trò cao nhất
          <Input
            value={leaderTitle}
            maxLength={150}
            onChange={(event) => onChange({ ...currentRoles, leaderTitle: event.target.value })}
          />
        </label>
        <label className="grid gap-2 text-sm font-semibold">
          Người giữ vai trò cao nhất
          <select className={selectClass} value={leaderId ?? ""} onChange={(event) => assignPerson(event.target.value)}>
            <option value="">Chọn một người</option>
            {leaderId && !byId.has(leaderId) && <option value={leaderId}>Hồ sơ không còn trong danh mục</option>}
            {renderPersonOptions(leaderId)}
          </select>
        </label>
        <p className="text-xs text-muted-foreground">Vai trò cao nhất dành cho một người.</p>
      </div>

      {groups.map((group, index) => (
        <div key={group.id} className="space-y-3 rounded-xl border border-border bg-card p-3">
          <div className="flex items-end gap-2">
            <label className="grid min-w-0 flex-1 gap-1 text-xs font-semibold">
              Tên vai trò {index + 1}
              <Input
                value={group.title}
                maxLength={150}
                onChange={(event) => onChange({
                  ...currentRoles,
                  groups: groups.map((item) => item.id === group.id ? { ...item, title: event.target.value } : item),
                })}
              />
            </label>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="shrink-0 text-destructive"
              aria-label={"Xóa vai trò " + group.title}
              onClick={() => onChange({ ...currentRoles, groups: groups.filter(({ id }) => id !== group.id) })}
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
          {group.memberIds.length > 0 && (
            <ul className="space-y-1">
              {group.memberIds.map((id) => {
                const person = byId.get(id);
                const label = person?.label ?? "Hồ sơ không còn trong danh mục";
                return (
                  <li key={id} className="flex items-center gap-2 rounded-lg border border-border px-2 py-1.5">
                    <ContentThumbnail url={person?.image?.url} className="h-9 w-11" sizes="44px" />
                    <span className="min-w-0 flex-1 text-sm font-medium">
                      {label}
                      {person?.detail && <span className="block text-xs font-normal text-muted-foreground">{person.detail}</span>}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={"Bỏ " + label + " khỏi " + group.title}
                      onClick={() => onChange({
                        ...currentRoles,
                        groups: groups.map((item) => item.id === group.id
                          ? { ...item, memberIds: item.memberIds.filter((memberId) => id !== memberId) } : item),
                      })}
                    >
                      <X className="size-4" aria-hidden />
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
          <select
            aria-label={"Thêm người vào " + group.title}
            className={selectClass}
            value=""
            onChange={(event) => assignPerson(event.target.value, group.id)}
          >
            <option value="" disabled>Thêm người vào vai trò này</option>
            {renderPersonOptions()}
          </select>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={() => onChange({
          ...currentRoles,
          groups: [...groups, { id: crypto.randomUUID(), title: "Vai trò mới", memberIds: [] }],
        })}
      >
        <Plus className="size-4" aria-hidden /> Thêm vai trò
      </Button>
      <p className="text-xs text-muted-foreground">Người đã phân vai được khóa trong danh sách chọn. Bỏ họ khỏi vai trò hiện tại để gán lại.</p>
      <Link className="inline-block text-xs font-medium text-primary underline" href="/admin/data?tab=speakers" target="_blank" rel="noopener">
        Sửa tên, chức danh và ảnh trong Danh mục
      </Link>
    </div>
  );
}
