import type { ForumSession } from "@/features/forum/types/forum-edition.types";

export const homeSessionLimit = 4;

export function selectHomeSessions(sessions: ForumSession[], selected?: string[]) {
  if (!selected) return sessions.slice(0, homeSessionLimit);
  const ids = new Set(selected);
  return sessions.filter(({ id }) => ids.has(id));
}

export function homeAgendaSessions(sessions: ForumSession[], selected?: string[]) {
  return selectHomeSessions(sessions, selected).map(({ timeRange, ...session }) => ({
    ...session,
    time: timeRange,
  }));
}

export const homeAgendaHeading = {
  title: "Chương Trình Các Phiên Nghị Sự",
  subtitle: "Lịch trình đối thoại khoa học, thảo luận chính sách và danh sách diễn giả tham luận chính thức.",
} as const;
