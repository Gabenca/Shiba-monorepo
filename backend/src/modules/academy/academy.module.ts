import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AcademyProgress } from "./academy-progress.entity";
import { Siba } from "../sibas/siba.entity";
import { AcademyService } from "./academy.service";
import { AcademyController } from "./academy.controller";

@Module({
  imports: [TypeOrmModule.forFeature([AcademyProgress, Siba])],
  controllers: [AcademyController],
  providers: [AcademyService],
  exports: [AcademyService],
})
export class AcademyModule {}
