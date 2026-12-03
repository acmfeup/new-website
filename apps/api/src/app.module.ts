import { Module } from "@nestjs/common";
import { EventsController } from "./events/events.controller";
import { EventsService } from "./events/events.service";
import { HealthController } from "./health/health.controller";
import { HealthService } from "./health/health.service";
import { TeamController } from "./team/team.controller";
import { TeamService } from "./team/team.service";

@Module({
  controllers: [HealthController, EventsController, TeamController],
  providers: [HealthService, EventsService, TeamService],
})
export class AppModule {}
