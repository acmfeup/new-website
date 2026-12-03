import type { UserRole } from "../db/schema";

export const ROLES_KEY = "allowedRoles";

export function hasAllowedRole(
  userRole: string | null | undefined,
  allowedRoles: readonly UserRole[],
): boolean {
  return allowedRoles.some((role) => role === userRole);
}
