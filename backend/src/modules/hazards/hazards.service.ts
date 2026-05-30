import { Injectable } from "@nestjs/common";
import { v4 as uuidv4 } from "uuid";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class HazardsService {
  constructor(private readonly prisma: PrismaService) {}

  async getActive() {
    return this.prisma.hazard.findMany({
      where: { expires_at: { gt: new Date() } },
    });
  }

  async create(kind: string, lat: number, lon: number, expiresAt?: string) {
    const expiresAtDate = expiresAt ? new Date(expiresAt) : new Date(Date.now() + 24 * 60 * 60 * 1000);
    return this.prisma.hazard.create({
      data: {
        id: uuidv4(),
        kind,
        lat,
        lon,
        expires_at: expiresAtDate,
      },
    });
  }
}
