import { Injectable } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";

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

  async upsertVaccination(sibaId: string, dto: Record<string, string | undefined>) {
    return this.prisma.healthVaccination.upsert({
      where: { siba_id: sibaId },
      create: { siba_id: sibaId, ...dto },
      update: dto,
    });
  }

  async getTreatments(sibaId: string) {
    return this.prisma.healthTreatment.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertTreatments(sibaId: string, dto: Record<string, string | undefined>) {
    return this.prisma.healthTreatment.upsert({
      where: { siba_id: sibaId },
      create: { siba_id: sibaId, ...dto },
      update: dto,
    });
  }

  async getParasites(sibaId: string) {
    return this.prisma.healthParasite.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertParasites(sibaId: string, dto: Record<string, string | number | undefined>) {
    return this.prisma.healthParasite.upsert({
      where: { siba_id: sibaId },
      create: { siba_id: sibaId, ...dto },
      update: dto,
    });
  }

  async getFirstAid(sibaId: string) {
    return this.prisma.healthFirstAid.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertFirstAid(sibaId: string, dto: Record<string, boolean | undefined>) {
    return this.prisma.healthFirstAid.upsert({
      where: { siba_id: sibaId },
      create: { siba_id: sibaId, ...dto },
      update: dto,
    });
  }

  async getMedicalId(sibaId: string) {
    return this.prisma.healthMedicalId.findUnique({ where: { siba_id: sibaId } });
  }

  async upsertMedicalId(sibaId: string, dto: Record<string, string | string[] | undefined>) {
    return this.prisma.healthMedicalId.upsert({
      where: { siba_id: sibaId },
      create: { siba_id: sibaId, ...dto },
      update: dto,
    });
  }
}
