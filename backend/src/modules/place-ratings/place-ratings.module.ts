import { Module } from "@nestjs/common";
import { PlaceRatingsService } from "./place-ratings.service";
import { PlaceRatingsController } from "./place-ratings.controller";

@Module({
  controllers: [PlaceRatingsController],
  providers: [PlaceRatingsService],
  exports: [PlaceRatingsService],
})
export class PlaceRatingsModule {}
