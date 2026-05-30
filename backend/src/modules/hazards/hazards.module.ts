import { Module } from "@nestjs/common";
import { HazardsService } from "./hazards.service";
import { HazardsController } from "./hazards.controller";

@Module({
  controllers: [HazardsController],
  providers: [HazardsService],
  exports: [HazardsService],
})
export class HazardsModule {}
