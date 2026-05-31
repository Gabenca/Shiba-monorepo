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
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get(":sibaId")
  getAll(@Param("sibaId") sibaId: string, @CurrentUser() user: User) {
    return this.healthService.getAll(sibaId, user.user_id);
}

  @Get(":sibaId/weight")
  getWeights(@Param("sibaId") sibaId: string, @CurrentUser() user: User) {
    return this.healthService.getWeights(sibaId, user.user_id);
  }

  @Post(":sibaId/weight")
  addWeight(@Param("sibaId") sibaId: string, @Body() dto: AddWeightDto, @CurrentUser() user: User) {
    return this.healthService.addWeight(sibaId, user.user_id, dto.weightKg);
  }

  @Get(":sibaId/vaccination")
  getVaccination(@Param("sibaId") sibaId: string, @CurrentUser() user: User) {
    return this.healthService.getVaccination(sibaId, user.user_id);
  }

  @Put(":sibaId/vaccination")
  upsertVaccination(@Param("sibaId") sibaId: string, @Body() dto: UpsertVaccinationDto, @CurrentUser() user: User) {
    return this.healthService.upsertVaccination(sibaId, user.user_id, dto);
  }

  @Get(":sibaId/treatments")
  getTreatments(@Param("sibaId") sibaId: string, @CurrentUser() user: User) {
    return this.healthService.getTreatments(sibaId, user.user_id);
  }

  @Put(":sibaId/treatments")
  upsertTreatments(@Param("sibaId") sibaId: string, @Body() dto: UpsertTreatmentDto, @CurrentUser() user: User) {
    return this.healthService.upsertTreatments(sibaId, user.user_id, dto);
  }

  @Get(":sibaId/parasites")
  getParasites(@Param("sibaId") sibaId: string, @CurrentUser() user: User) {
    return this.healthService.getParasites(sibaId, user.user_id);
  }

  @Put(":sibaId/parasites")
  upsertParasites(@Param("sibaId") sibaId: string, @Body() dto: UpsertParasiteDto, @CurrentUser() user: User) {
    return this.healthService.upsertParasites(sibaId, user.user_id, dto);
  }

  @Get(":sibaId/first-aid")
  getFirstAid(@Param("sibaId") sibaId: string, @CurrentUser() user: User) {
    return this.healthService.getFirstAid(sibaId, user.user_id);
  }

  @Put(":sibaId/first-aid")
  upsertFirstAid(@Param("sibaId") sibaId: string, @Body() dto: UpsertFirstAidDto, @CurrentUser() user: User) {
    return this.healthService.upsertFirstAid(sibaId, user.user_id, dto);
  }

  @Get(":sibaId/medical-id")
  getMedicalId(@Param("sibaId") sibaId: string, @CurrentUser() user: User) {
    return this.healthService.getMedicalId(sibaId, user.user_id);
  }

  @Put(":sibaId/medical-id")
  upsertMedicalId(@Param("sibaId") sibaId: string, @Body() dto: UpsertMedicalIdDto, @CurrentUser() user: User) {
    return this.healthService.upsertMedicalId(sibaId, user.user_id, dto);
  }
}
