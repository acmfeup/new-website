import { Module } from "@nestjs/common";
import { EventsController } from "./events/events.controller";
import { EventsService } from "./events/events.service";
import { HealthController } from "./health/health.controller";
import { HealthService } from "./health/health.service";
import { MeController } from "./me/me.controller";
import { MeService } from "./me/me.service";

@Module({
  controllers: [HealthController, EventsController, MeController],
  providers: [HealthService, EventsService, MeService],
})
export class AppModule {}
