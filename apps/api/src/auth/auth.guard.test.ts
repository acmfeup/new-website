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

  @Roles("event_editor")
  restricted() {}

  @Roles("member")
  member() {}

  @Roles("admin")
  admin() {}
}

@Roles("admin")
class AdminRoutes {
  @Authenticated()
  authenticated() {}
}

function contextFor(
  req: object,
  handler = TestRoutes.prototype.authenticated,
  controller: object = TestRoutes,
) {
  return {
    getHandler: () => handler,
    getClass: () => controller,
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

  it("rejects a member on an event editor route", async () => {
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

  it.each(["event_editor", "admin"])(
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

  it("allows an event editor on a member route", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "event_editor" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    await expect(
      guard.canActivate(
        contextFor({ headers: {} }, TestRoutes.prototype.member),
      ),
    ).resolves.toBe(true);
  });

  it("rejects an event editor on an admin route", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "event_editor" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    await expect(
      guard.canActivate(
        contextFor({ headers: {} }, TestRoutes.prototype.admin),
      ),
    ).rejects.toThrow(ForbiddenException);
  });

  it("lets a method replace its controller's role restriction", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "member" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    await expect(
      guard.canActivate(
        contextFor(
          { headers: {} },
          AdminRoutes.prototype.authenticated,
          AdminRoutes,
        ),
      ),
    ).resolves.toBe(true);
  });
});
