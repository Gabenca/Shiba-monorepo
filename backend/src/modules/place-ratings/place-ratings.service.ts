import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { PlaceRating } from "./place-rating.entity";

@Injectable()
export class PlaceRatingsService {
  constructor(
    @InjectRepository(PlaceRating)
    private readonly ratingsRepository: Repository<PlaceRating>,
  ) {}

  async getSummary(kind: string, placeId: string): Promise<{ count: number; average: number }> {
    const ratings = await this.ratingsRepository.find({
      where: { place_kind: kind, place_id: placeId },
    });
    const count = ratings.length;
    const average = count > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / count
      : 0;
    return { count, average: Math.round(average * 10) / 10 };
  }

  async upsert(kind: string, placeId: string, userId: string, rating: number): Promise<PlaceRating> {
    let existing = await this.ratingsRepository.findOne({
      where: { place_kind: kind, place_id: placeId, user_id: userId },
    });
    if (existing) {
      existing.rating = rating;
    } else {
      existing = this.ratingsRepository.create({
        place_kind: kind,
        place_id: placeId,
        user_id: userId,
        rating,
      });
    }
    return this.ratingsRepository.save(existing);
  }
}
