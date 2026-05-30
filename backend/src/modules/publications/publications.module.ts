import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SibaPublication } from "./siba-publication.entity";
import { Siba } from "../sibas/siba.entity";
import { PublicationsService } from "./publications.service";
import { PublicationsController } from "./publications.controller";

@Module({
  imports: [TypeOrmModule.forFeature([SibaPublication, Siba])],
  controllers: [PublicationsController],
  providers: [PublicationsService],
  exports: [PublicationsService],
})
export class PublicationsModule {}
