import { Injectable } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";
import { UpsertVaccinationDto } from "./dto/upsert-vaccination.dto";
import { UpsertTreatmentDto } from "./dto/upsert-treatment.dto";
import { UpsertParasiteDto } from "./dto/upsert-parasite.dto";
import { UpsertFirstAidDto } from "./dto/upsert-first-aid.dto";
import { UpsertMedicalIdDto } from "./dto/upsert-medical-id.dto";

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(sibaId: string) {
    const [weight, vaccination, treatment, parasite, firstAid, medicalId] =
      await Promise.all([
        this.prisma.healthWeight.findMany({ where: { siba_id: sibaId }, orderBy: { measured_at: "desc" } }),
        this.prisma.healthVaccination.findUnique({ where: { siba_id: sibaId } }),
        this.prisma.healthTreatment.findUnique({ where: { siba_id: sibaId } }),
        this.prisma.healthParasite.findUnique({ where: { siba_id: sibaId } }),
        this.prisma.healthFirstAid.findUnique({ where: { siba_id: sibaId } }),
        this.prisma.healthMedicalId.findUnique({ where: { siba_id: sibaId } }),
      ]);
    return { weight, vaccination, treatment, parasite, firstAid, medicalId };
  }

  async getWeight(sibaId: string) {
    const weights = await this.prisma.healthWeight.findMany({
      where: { siba_id: sibaId },
      orderBy: { measured_at: "desc" },
      take: 1,
    });
    return weights[0] ?? null;
  }

  async addWeight(sibaId: string, weightKg: number) {
    return this.prisma.healthWeight.create({
      data: {
        id: uuidv4(),
        siba_id: sibaId,
        weight_kg: weightKg,
      },
    });
  }

  async getWeights(sibaId: string) {
    return this.prisma.healthWeight.findMany({
      where: { siba_id: sibaId },
      orderBy: { measured_at: "desc" },
    });
  }

  async getVaccination(sibaId: string) {
    return this.prisma.healthVaccination.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertVaccination(sibaId: string, dto: UpsertVaccinationDto) {
    return this.prisma.healthVaccination.upsert({
      where: { siba_id: sibaId },
      create: {
        siba_id: sibaId,
        rabies_last_shot: dto.rabies_last_shot ?? null,
        complex_last_shot: dto.complex_last_shot ?? null,
      },
      update: {
        rabies_last_shot: dto.rabies_last_shot,
        complex_last_shot: dto.complex_last_shot,
      },
    });
  }

  async getTreatments(sibaId: string) {
    return this.prisma.healthTreatment.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertTreatments(sibaId: string, dto: UpsertTreatmentDto) {
    return this.prisma.healthTreatment.upsert({
      where: { siba_id: sibaId },
      create: {
        siba_id: sibaId,
        ticks_last_treatment: dto.ticks_last_treatment ?? null,
        worms_last_treatment: dto.worms_last_treatment ?? null,
      },
      update: {
        ticks_last_treatment: dto.ticks_last_treatment,
        worms_last_treatment: dto.worms_last_treatment,
      },
    });
  }

  async getParasites(sibaId: string) {
    return this.prisma.healthParasite.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertParasites(sibaId: string, dto: UpsertParasiteDto) {
    return this.prisma.healthParasite.upsert({
      where: { siba_id: sibaId },
      create: {
        siba_id: sibaId,
        drug_name: dto.drug_name ?? null,
        custom_drug_name: dto.custom_drug_name ?? null,
        taken_at: dto.taken_at ?? null,
        cycle_days: dto.cycle_days ?? null,
      },
      update: {
        drug_name: dto.drug_name,
        custom_drug_name: dto.custom_drug_name,
        taken_at: dto.taken_at,
        cycle_days: dto.cycle_days,
      },
    });
  }

  async getFirstAid(sibaId: string) {
    return this.prisma.healthFirstAid.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertFirstAid(sibaId: string, dto: UpsertFirstAidDto) {
    return this.prisma.healthFirstAid.upsert({
      where: { siba_id: sibaId },
      create: {
        siba_id: sibaId,
        has_kit: dto.has_kit ?? false,
        knows_cpr: dto.knows_cpr ?? false,
      },
      update: {
        has_kit: dto.has_kit,
        knows_cpr: dto.knows_cpr,
      },
    });
  }

  async getMedicalId(sibaId: string) {
    return this.prisma.healthMedicalId.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertMedicalId(sibaId: string, dto: UpsertMedicalIdDto) {
    return this.prisma.healthMedicalId.upsert({
      where: { siba_id: sibaId },
      create: {
        siba_id: sibaId,
        chip_number: dto.chip_number ?? null,
        blood_type: dto.blood_type ?? null,
        allergies: dto.allergies ?? [],
      },
      update: {
        chip_number: dto.chip_number,
        blood_type: dto.blood_type,
        allergies: dto.allergies,
      },
    });
  }
}
