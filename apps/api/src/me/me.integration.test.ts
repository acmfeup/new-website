import type { AddressInfo } from "node:net";
import { Controller, Get, INestApplication, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { auth } from "../auth/auth";
import { Authenticated, Roles } from "../auth/auth.decorators";
import type { AuthSession } from "../auth/auth.guard";
import { MeController } from "./me.controller";
import { MeService } from "./me.service";

@Controller("restricted")
class RestrictedController {
  @Get()
  @Roles("event_editor")
  get() {
    return { ok: true };
  }
}

@Controller("admin")
@Roles("admin")
class AdminController {
  @Get("profile")
  @Authenticated()
  profile() {
    return { ok: true };
  }
}

@Module({
  controllers: [MeController, RestrictedController, AdminController],
  providers: [
    {
      provide: MeService,
      useValue: { findMemberProfiles: async () => [] },
    },
  ],
})
class TestModule {}

describe("GET /me", () => {
  let app: INestApplication;
  let baseUrl: string;

  beforeAll(async () => {
    app = await NestFactory.create(TestModule, { logger: false });
    await app.listen(0, "127.0.0.1");
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(() => vi.restoreAllMocks());
  afterAll(async () => app.close());

  it("returns 401 without a session", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue(null);

    const response = await fetch(`${baseUrl}/me`);

    expect(response.status).toBe(401);
  });

  it("returns the user and profiles with a session", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: {
        id: "u1",
        name: "Ana",
        email: "ana@acmfeup.eu",
        image: null,
        role: "member",
      },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    const response = await fetch(`${baseUrl}/me`, {
      headers: { cookie: "session=test" },
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      user: {
        id: "u1",
        name: "Ana",
        email: "ana@acmfeup.eu",
        image: null,
      },
      role: "member",
      memberProfiles: [],
    });
  });

  it("returns 403 to a member on an event editor route", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "member" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    const response = await fetch(`${baseUrl}/restricted`, {
      headers: { cookie: "session=test" },
    });

    expect(response.status).toBe(403);
  });

  it("lets an admin access an event editor route", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "admin" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    const response = await fetch(`${baseUrl}/restricted`, {
      headers: { cookie: "session=test" },
    });

    expect(response.status).toBe(200);
  });

  it("lets a method replace its controller's admin requirement", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "member" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    const response = await fetch(`${baseUrl}/admin/profile`, {
      headers: { cookie: "session=test" },
    });

    expect(response.status).toBe(200);
  });
});
