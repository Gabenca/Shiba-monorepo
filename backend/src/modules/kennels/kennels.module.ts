import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Kennel } from "./kennel.entity";
import { SibaKennel } from "./siba-kennel.entity";
import { Siba } from "../sibas/siba.entity";
import { User } from "../users/user.entity";
import { KennelsService } from "./kennels.service";
import { KennelsController } from "./kennels.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Kennel, SibaKennel, Siba, User])],
  controllers: [KennelsController],
  providers: [KennelsService],
  exports: [KennelsService],
})
export class KennelsModule {}
