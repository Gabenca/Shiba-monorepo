import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { PlaceRating } from "./place-rating.entity";
import { PlaceRatingsService } from "./place-ratings.service";
import { PlaceRatingsController } from "./place-ratings.controller";

@Module({
  imports: [TypeOrmModule.forFeature([PlaceRating])],
  controllers: [PlaceRatingsController],
  providers: [PlaceRatingsService],
  exports: [PlaceRatingsService],
})
export class PlaceRatingsModule {}
