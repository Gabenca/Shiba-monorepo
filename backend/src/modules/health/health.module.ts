import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HealthWeight } from "./health-weight.entity";
import { HealthVaccination } from "./health-vaccination.entity";
import { HealthTreatment } from "./health-treatment.entity";
import { HealthParasite } from "./health-parasite.entity";
import { HealthFirstAid } from "./health-first-aid.entity";
import { HealthMedicalId } from "./health-medical-id.entity";
import { Siba } from "../sibas/siba.entity";
import { HealthService } from "./health.service";
import { HealthController } from "./health.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      HealthWeight,
      HealthVaccination,
      HealthTreatment,
      HealthParasite,
      HealthFirstAid,
      HealthMedicalId,
      Siba,
    ]),
  ],
  controllers: [HealthController],
  providers: [HealthService],
  exports: [HealthService],
})
export class HealthModule {}
