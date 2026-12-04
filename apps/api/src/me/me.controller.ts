import { Controller, Get, Req } from "@nestjs/common";
import { Authenticated } from "../auth/auth.decorators";
import type { AuthedRequest } from "../auth/auth.guard";
import { MeService } from "./me.service";

@Controller("me")
export class MeController {
  constructor(private readonly me: MeService) {}

  @Get()
  @Authenticated()
  async getMe(@Req() req: AuthedRequest) {
    const { id, name, email, image, role } = req.user;

    return {
      user: { id, name, email, image },
      role,
      memberProfiles: await this.me.findMemberProfiles(id),
    };
  }
}
