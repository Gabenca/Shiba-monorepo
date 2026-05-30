import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { HealthWeight } from "./health-weight.entity";
import { HealthVaccination } from "./health-vaccination.entity";
import { HealthTreatment } from "./health-treatment.entity";
import { HealthParasite } from "./health-parasite.entity";
import { HealthFirstAid } from "./health-first-aid.entity";
import { HealthMedicalId } from "./health-medical-id.entity";

@Injectable()
export class HealthService {
  constructor(
    @InjectRepository(HealthWeight)
    private readonly weightRepository: Repository<HealthWeight>,
    @InjectRepository(HealthVaccination)
    private readonly vaccinationRepository: Repository<HealthVaccination>,
    @InjectRepository(HealthTreatment)
    private readonly treatmentRepository: Repository<HealthTreatment>,
    @InjectRepository(HealthParasite)
    private readonly parasiteRepository: Repository<HealthParasite>,
    @InjectRepository(HealthFirstAid)
    private readonly firstAidRepository: Repository<HealthFirstAid>,
    @InjectRepository(HealthMedicalId)
    private readonly medicalIdRepository: Repository<HealthMedicalId>,
  ) {}

  async getAll(sibaId: string) {
    const [weight, vaccination, treatment, parasite, firstAid, medicalId] =
      await Promise.all([
        this.weightRepository.find({ where: { siba_id: sibaId }, order: { measured_at: "DESC" } }),
        this.vaccinationRepository.findOne({ where: { siba_id: sibaId } }),
        this.treatmentRepository.findOne({ where: { siba_id: sibaId } }),
        this.parasiteRepository.findOne({ where: { siba_id: sibaId } }),
        this.firstAidRepository.findOne({ where: { siba_id: sibaId } }),
        this.medicalIdRepository.findOne({ where: { siba_id: sibaId } }),
      ]);
    return { weight, vaccination, treatment, parasite, firstAid, medicalId };
  }

  async getWeight(sibaId: string): Promise<HealthWeight | null> {
    const weights = await this.weightRepository.find({
      where: { siba_id: sibaId },
      order: { measured_at: "DESC" },
      take: 1,
    });
    return weights[0] ?? null;
  }

  async addWeight(sibaId: string, weightKg: number): Promise<HealthWeight> {
    const entry = this.weightRepository.create({
      id: uuidv4(),
      siba_id: sibaId,
      weight_kg: weightKg,
    });
    return this.weightRepository.save(entry);
  }

  async getWeights(sibaId: string): Promise<HealthWeight[]> {
    return this.weightRepository.find({
      where: { siba_id: sibaId },
      order: { measured_at: "DESC" },
    });
  }

  async getVaccination(sibaId: string): Promise<HealthVaccination | null> {
    return this.vaccinationRepository.findOne({ where: { siba_id: sibaId } });
  }

  async upsertVaccination(sibaId: string, dto: Record<string, string | undefined>): Promise<HealthVaccination> {
    let entity = await this.vaccinationRepository.findOne({ where: { siba_id: sibaId } });
    if (!entity) {
      entity = this.vaccinationRepository.create({ siba_id: sibaId, ...dto });
    } else {
      Object.assign(entity, dto);
    }
    return this.vaccinationRepository.save(entity);
  }

  async getTreatments(sibaId: string): Promise<HealthTreatment | null> {
    return this.treatmentRepository.findOne({ where: { siba_id: sibaId } });
  }

  async upsertTreatments(sibaId: string, dto: Record<string, string | undefined>): Promise<HealthTreatment> {
    let entity = await this.treatmentRepository.findOne({ where: { siba_id: sibaId } });
    if (!entity) {
      entity = this.treatmentRepository.create({ siba_id: sibaId, ...dto });
    } else {
      Object.assign(entity, dto);
    }
    return this.treatmentRepository.save(entity);
  }

  async getParasites(sibaId: string): Promise<HealthParasite | null> {
    return this.parasiteRepository.findOne({ where: { siba_id: sibaId } });
  }

  async upsertParasites(sibaId: string, dto: Record<string, string | number | undefined>): Promise<HealthParasite> {
    let entity = await this.parasiteRepository.findOne({ where: { siba_id: sibaId } });
    if (!entity) {
      entity = this.parasiteRepository.create({ siba_id: sibaId, ...dto });
    } else {
      Object.assign(entity, dto);
    }
    return this.parasiteRepository.save(entity);
  }

  async getFirstAid(sibaId: string): Promise<HealthFirstAid | null> {
    return this.firstAidRepository.findOne({ where: { siba_id: sibaId } });
  }

  async upsertFirstAid(sibaId: string, dto: Record<string, boolean | undefined>): Promise<HealthFirstAid> {
    let entity = await this.firstAidRepository.findOne({ where: { siba_id: sibaId } });
    if (!entity) {
      entity = this.firstAidRepository.create({ siba_id: sibaId, ...dto });
    } else {
      Object.assign(entity, dto);
    }
    return this.firstAidRepository.save(entity);
  }

  async getMedicalId(sibaId: string): Promise<HealthMedicalId | null> {
    return this.medicalIdRepository.findOne({ where: { siba_id: sibaId } });
  }

  async upsertMedicalId(sibaId: string, dto: Record<string, string | string[] | undefined>): Promise<HealthMedicalId> {
    let entity = await this.medicalIdRepository.findOne({ where: { siba_id: sibaId } });
    if (!entity) {
      entity = this.medicalIdRepository.create({ siba_id: sibaId, ...dto });
    } else {
      Object.assign(entity, dto);
    }
    return this.medicalIdRepository.save(entity);
  }
}
