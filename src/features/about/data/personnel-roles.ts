import { z } from "zod";

const personId = z.string().trim().min(1).max(255);

export const personnelRolesSchema = z.object({
  leaderId: personId.nullable(),
  leaderTitle: z.string().trim().min(1, "Nhập tên vai trò cao nhất.").max(150).optional(),
  groups: z.array(z.object({
    id: personId,
    title: z.string().trim().min(1, "Nhập tên vai trò.").max(150),
    memberIds: z.array(personId),
  })),
}).superRefine(({ leaderId, groups }, context) => {
  const groupIds = groups.map(({ id }) => id);
  if (new Set(groupIds).size !== groupIds.length) {
    context.addIssue({ code: "custom", path: ["groups"], message: "Vai trò bị trùng." });
  }
  const people = [leaderId, ...groups.flatMap(({ memberIds }) => memberIds)].filter(Boolean);
  if (new Set(people).size !== people.length) {
    context.addIssue({ code: "custom", path: ["groups"], message: "Mỗi người chỉ giữ một vai trò trong danh sách." });
  }
});

export type PersonnelRoles = z.infer<typeof personnelRolesSchema>;
export type PersonnelSection = "council" | "executive";

export const personnelLeadTitles = {
  council: "Chủ Tịch Hội Đồng",
  executive: "Trưởng Ban Điều Hành",
} satisfies Record<PersonnelSection, string>;
