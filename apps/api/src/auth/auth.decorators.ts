import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import type { UserRole } from "../db/schema";
import { AuthGuard } from "./auth.guard";
import { ROLES_KEY } from "./roles";

export function Authenticated() {
  return applyDecorators(SetMetadata(ROLES_KEY, null), UseGuards(AuthGuard));
}

export function Roles(...roles: [UserRole, ...UserRole[]]) {
  return applyDecorators(SetMetadata(ROLES_KEY, roles), UseGuards(AuthGuard));
}
