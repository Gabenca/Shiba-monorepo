import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class PlaceRatingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(kind: string, placeId: string): Promise<{ count: number; average: number }> {
    const result = await this.prisma.placeRating.aggregate({
      where: { place_kind: kind, place_id: placeId },
      _avg: { rating: true },
      _count: true,
    });
    return {
      count: result._count,
      average: Math.round((result._avg.rating ?? 0) * 10) / 10,
    };
  }

  async upsert(kind: string, placeId: string, userId: string, rating: number) {
    const existing = await this.prisma.placeRating.findFirst({
      where: { place_kind: kind, place_id: placeId, user_id: userId },
    });
    if (existing) {
      return this.prisma.placeRating.update({
        where: { id: existing.id },
        data: { rating },
      });
    }
    return this.prisma.placeRating.create({
      data: { place_kind: kind, place_id: placeId, user_id: userId, rating },
    });
  }
}
