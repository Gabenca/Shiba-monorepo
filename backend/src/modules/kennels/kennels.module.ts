import { Module } from "@nestjs/common";
import { KennelsService } from "./kennels.service";
import { KennelsController } from "./kennels.controller";

@Module({
  controllers: [KennelsController],
  providers: [KennelsService],
  exports: [KennelsService],
})
export class KennelsModule {}
