import {
  Controller, Get, Post, Put, Param, Body,
} from "@nestjs/common";
import { HealthService } from "./health.service";
import { AddWeightDto } from "./dto/add-weight.dto";
import { UpsertVaccinationDto } from "./dto/upsert-vaccination.dto";
import { UpsertTreatmentDto } from "./dto/upsert-treatment.dto";
import { UpsertParasiteDto } from "./dto/upsert-parasite.dto";
import { UpsertFirstAidDto } from "./dto/upsert-first-aid.dto";
import { UpsertMedicalIdDto } from "./dto/upsert-medical-id.dto";

@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get(":sibaId")
  getAll(@Param("sibaId") sibaId: string) {
    return this.healthService.getAll(sibaId);
  }

  @Get(":sibaId/weight")
  getWeights(@Param("sibaId") sibaId: string) {
    return this.healthService.getWeights(sibaId);
  }

  @Post(":sibaId/weight")
  addWeight(@Param("sibaId") sibaId: string, @Body() dto: AddWeightDto) {
    return this.healthService.addWeight(sibaId, dto.weightKg);
  }

  @Get(":sibaId/vaccination")
  getVaccination(@Param("sibaId") sibaId: string) {
    return this.healthService.getVaccination(sibaId);
  }

  @Put(":sibaId/vaccination")
  upsertVaccination(@Param("sibaId") sibaId: string, @Body() dto: UpsertVaccinationDto) {
    return this.healthService.upsertVaccination(sibaId, dto as unknown as Record<string, string | undefined>);
  }

  @Get(":sibaId/treatments")
  getTreatments(@Param("sibaId") sibaId: string) {
    return this.healthService.getTreatments(sibaId);
  }

  @Put(":sibaId/treatments")
  upsertTreatments(@Param("sibaId") sibaId: string, @Body() dto: UpsertTreatmentDto) {
    return this.healthService.upsertTreatments(sibaId, dto as unknown as Record<string, string | undefined>);
  }

  @Get(":sibaId/parasites")
  getParasites(@Param("sibaId") sibaId: string) {
    return this.healthService.getParasites(sibaId);
  }

  @Put(":sibaId/parasites")
  upsertParasites(@Param("sibaId") sibaId: string, @Body() dto: UpsertParasiteDto) {
    return this.healthService.upsertParasites(sibaId, dto as unknown as Record<string, string | number | undefined>);
  }

  @Get(":sibaId/first-aid")
  getFirstAid(@Param("sibaId") sibaId: string) {
    return this.healthService.getFirstAid(sibaId);
  }

  @Put(":sibaId/first-aid")
  upsertFirstAid(@Param("sibaId") sibaId: string, @Body() dto: UpsertFirstAidDto) {
    return this.healthService.upsertFirstAid(sibaId, dto as unknown as Record<string, boolean | undefined>);
  }

  @Get(":sibaId/medical-id")
  getMedicalId(@Param("sibaId") sibaId: string) {
    return this.healthService.getMedicalId(sibaId);
  }

  @Put(":sibaId/medical-id")
  upsertMedicalId(@Param("sibaId") sibaId: string, @Body() dto: UpsertMedicalIdDto) {
    return this.healthService.upsertMedicalId(sibaId, dto as unknown as Record<string, string | string[] | undefined>);
  }
}
