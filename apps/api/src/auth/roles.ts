import type { UserRole } from "../db/schema";

export const ROLES_KEY = "allowedRoles";

const roleRank: Record<UserRole, number> = {
  member: 0,
  event_editor: 1,
  admin: 2,
};

function isUserRole(role: string | null | undefined): role is UserRole {
  return typeof role === "string" && Object.hasOwn(roleRank, role);
}

export function hasAllowedRole(
  userRole: string | null | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  if (!isUserRole(userRole)) {
    return false;
  }

  return allowedRoles.some((role) => roleRank[userRole] >= roleRank[role]);
}
