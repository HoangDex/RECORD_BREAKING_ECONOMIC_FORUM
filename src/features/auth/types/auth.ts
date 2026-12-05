export type UserRole = "user" | "expert" | "policymaker" | "admin" | "manager";

export const cmsRoleLabels = { ADMIN: "Admin", MANAGER: "Manager" } as const;
export type CmsRole = keyof typeof cmsRoleLabels;

export interface CmsAccount {
  id: string;
  name: string;
  email: string;
  role: CmsRole;
  enabled: boolean;
  hasPassword: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthSession {
  user: User | null;
  isAuthenticated: boolean;
}
