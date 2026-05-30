import { Module } from "@nestjs/common";
import { SibasService } from "./sibas.service";
import { SibasController } from "./sibas.controller";

@Module({
  controllers: [SibasController],
  providers: [SibasService],
  exports: [SibasService],
})
export class SibasModule {}
