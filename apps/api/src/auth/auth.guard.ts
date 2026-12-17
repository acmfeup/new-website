import type { IncomingMessage } from "node:http";
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { fromNodeHeaders } from "better-auth/node";
import type { UserRole } from "../db/schema";
import { auth } from "./auth";
import { hasAllowedRole, ROLES_KEY } from "./roles";

export type AuthSession = NonNullable<
  Awaited<ReturnType<typeof auth.api.getSession>>
>;

export type AuthedRequest = IncomingMessage & {
  user: AuthSession["user"];
  session: AuthSession["session"];
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const result = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!result) {
      throw new UnauthorizedException();
    }

    const roles = this.reflector.getAllAndOverride<readonly UserRole[] | null>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (roles && !hasAllowedRole(result.user.role, roles)) {
      throw new ForbiddenException();
    }

    req.user = result.user;
    req.session = result.session;
    return true;
  }
}
