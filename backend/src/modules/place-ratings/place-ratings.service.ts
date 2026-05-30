import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../common/prisma.service";

@Injectable()
export class PlaceRatingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(kind: string, placeId: string): Promise<{ count: number; average: number }> {
    const ratings = await this.prisma.placeRating.findMany({
      where: { place_kind: kind, place_id: placeId },
    });
    const count = ratings.length;
    const average = count > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / count
      : 0;
    return { count, average: Math.round(average * 10) / 10 };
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
