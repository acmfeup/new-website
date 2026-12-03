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
import { Roles } from "../auth/auth.decorators";
import type { AuthSession } from "../auth/auth.guard";
import { MeController } from "./me.controller";
import { MeService } from "./me.service";

@Controller("restricted")
class RestrictedController {
  @Get()
  @Roles("editor", "admin")
  get() {
    return { ok: true };
  }
}

@Module({
  controllers: [MeController, RestrictedController],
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

  it("returns 403 to a member on an editor or admin route", async () => {
    vi.spyOn(auth.api, "getSession").mockResolvedValue({
      user: { id: "u1", role: "member" },
      session: { id: "s1", userId: "u1" },
    } as AuthSession);

    const response = await fetch(`${baseUrl}/restricted`, {
      headers: { cookie: "session=test" },
    });

    expect(response.status).toBe(403);
  });
});
