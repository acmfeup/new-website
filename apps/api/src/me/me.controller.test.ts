import { describe, expect, it, vi } from "vitest";
import type { AuthedRequest } from "../auth/auth.guard";
import { MeController } from "./me.controller";
import type { MeService } from "./me.service";

const user = {
  id: "u1",
  name: "Ana",
  email: "ana@acmfeup.eu",
  image: null,
  role: "event_editor",
};

describe("MeController", () => {
  it("returns the user, role and linked member profiles", async () => {
    const memberProfiles = [
      {
        id: 1,
        name: "Ana",
        role: "Coordinator",
        photoUrl: null,
        links: [],
        department: { id: 2, name: "Events" },
      },
      {
        id: 2,
        name: "Ana",
        role: "Mentor",
        photoUrl: null,
        links: [],
        department: { id: 3, name: "Education" },
      },
    ];
    const findMemberProfiles = vi.fn().mockResolvedValue(memberProfiles);
    const controller = new MeController({
      findMemberProfiles,
    } as unknown as MeService);

    await expect(controller.getMe({ user } as AuthedRequest)).resolves.toEqual({
      user: {
        id: "u1",
        name: "Ana",
        email: "ana@acmfeup.eu",
        image: null,
      },
      role: "event_editor",
      memberProfiles,
    });
    expect(findMemberProfiles).toHaveBeenCalledWith("u1");
  });

  it("returns an empty list when no member profile is linked", async () => {
    const controller = new MeController({
      findMemberProfiles: vi.fn().mockResolvedValue([]),
    } as unknown as MeService);

    await expect(
      controller.getMe({ user } as AuthedRequest),
    ).resolves.toMatchObject({
      memberProfiles: [],
    });
  });
});
