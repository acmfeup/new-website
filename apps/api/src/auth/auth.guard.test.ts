import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { auth } from "./auth";
import { Authenticated, Roles } from "./auth.decorators";
import { AuthGuard, AuthSession } from "./auth.guard";

class TestRoutes {
  @Authenticated()
  authenticated() {}

  @Roles("editor", "admin")
  restricted() {}
}

function contextFor(req: object, handler = TestRoutes.prototype.authenticated) {
  return {
    getHandler: () => handler,
    getClass: () => TestRoutes,
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

const guard = new AuthGuard(new Reflector());

describe("AuthGuard", () => {
  afterEach(() => vi.restoreAllMocks());

  it("rejects a request without a session", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);
    const req = { headers: {} };

    await expect(guard.canActivate(contextFor(req))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it("puts the session's user on the request", async () => {
    const result = {
      user: { id: "u1", email: "ana@acmfeup.eu", role: "member" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession;
    vi.spyOn(auth.api, "getSession").mockResolvedValue(result);
    const req = { headers: { cookie: "x" } };

    await expect(guard.canActivate(contextFor(req))).resolves.toBe(true);
    expect(req).toMatchObject({ user: result.user, session: result.session });
  });

  it("rejects a member on an editor or admin route", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "member" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    await expect(
      guard.canActivate(
        contextFor({ headers: {} }, TestRoutes.prototype.restricted),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it.each(["editor", "admin"])(
    "accepts an %s on a restricted route",
    async (role) => {
      vi.spyOn(auth.api, "getSession").mockResolvedValue({
        user: { id: "u1", role },
        session: { id: "s1", userId: "u1" },
      } as AuthSession);

      await expect(
        guard.canActivate(
          contextFor({ headers: {} }, TestRoutes.prototype.restricted),
        ),
      ).resolves.toBe(true);
    },
  );
});
