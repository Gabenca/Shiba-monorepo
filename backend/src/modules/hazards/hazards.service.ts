import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, MoreThan } from "typeorm";
import { v4 as uuidv4 } from "uuid";
import { Hazard } from "./hazard.entity";

@Injectable()
export class HazardsService {
  constructor(
    @InjectRepository(Hazard)
    private readonly hazardRepository: Repository<Hazard>,
  ) {}

  async getActive(): Promise<Hazard[]> {
    return this.hazardRepository.find({
      where: { expires_at: MoreThan(new Date()) },
    });
  }

  async create(kind: string, lat: number, lon: number, expiresAt?: string): Promise<Hazard> {
    const expiresAtDate = expiresAt ? new Date(expiresAt) : new Date(Date.now() + 24 * 60 * 60 * 1000);
    const hazard = this.hazardRepository.create({
      id: uuidv4(),
      kind,
      lat,
      lon,
      expires_at: expiresAtDate,
    });
    return this.hazardRepository.save(hazard);
  }
}
