import Link from "@/components/ui/app-link";
import { ContentThumbnail } from "@/features/media/components/content-thumbnail";
import { getForumSessionAssignments } from "@/features/forum/data/forum-program";
import { HEF_2026_EDITION } from "@/features/forum/data/forum-fallback.data";
import type { MasterDataSpeaker } from "../../../types/master-data.types";
import type { UniversalSectionProps } from "../../../types/page.types";

interface ForumSessionAssignmentsFormProps {
  section: UniversalSectionProps;
  catalog: MasterDataSpeaker[];
  onChange: (key: string, value: unknown) => void;
}

export function ForumSessionAssignmentsForm({
  section,
  catalog,
  onChange,
}: ForumSessionAssignmentsFormProps) {
  const sessions = getForumSessionAssignments(section);
  const options = new Map<string, { name: string; avatarUrl?: string | null }>();
  for (const speaker of [
    ...catalog,
    ...sessions.flatMap(({ session }) => session.speakers),
    ...HEF_2026_EDITION.speakers,
  ]) {
    if (!options.has(speaker.id)) options.set(speaker.id, { name: speaker.name, avatarUrl: speaker.avatarUrl });
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-brand-soft p-4">
      <h3 className="text-sm font-bold text-brand-primary-text">Diễn giả của từng phiên</h3>
      <Link href="/admin/data?tab=forum-sessions" className="text-xs font-medium text-primary underline">
        Thêm hoặc sửa phiên trong Danh mục
      </Link>
      {sessions.map(({ session, speakerIds }) => {
        const selected = speakerIds.map((id) => {
          const key = String(id);
          if (options.has(key)) return key;
          return (
            catalog.find(
              (speaker) => speaker.id === key.replace(/^spk_(\d+)$/, "$1") || speaker.slug === key
            )?.id ?? key
          );
        });
        const choices = new Map(options);
        for (const id of selected) {
          if (!choices.has(id)) choices.set(id, { name: "Diễn giả không còn trong danh mục" });
        }

        return (
          <details key={session.id} className="rounded-lg border border-border bg-card p-3">
            <summary className="cursor-pointer text-xs font-semibold text-brand-primary-text">
              Phiên {session.order} · {session.title} ({new Set(selected).size} diễn giả)
            </summary>
            <ul className="mt-2 max-h-60 space-y-1 overflow-y-auto">
              {Array.from(choices, ([id, { name, avatarUrl }]) => (
                <li key={id}>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-md p-1.5 text-sm text-foreground hover:bg-muted">
                    <ContentThumbnail url={avatarUrl} className="size-9" sizes="36px" />
                    <span className="min-w-0 flex-1 font-medium">{name}</span>
                    <input
                      type="checkbox"
                      checked={selected.includes(id)}
                      className="size-4 shrink-0 accent-primary"
                      onChange={(event) => {
                        const ids = selected.filter((value) => value !== id);
                        if (event.target.checked) ids.push(id);
                        onChange("speakerIdsBySession", {
                          ...section.speakerIdsBySession,
                          [session.id]: Array.from(new Set(ids)),
                        });
                      }}
                    />
                  </label>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
