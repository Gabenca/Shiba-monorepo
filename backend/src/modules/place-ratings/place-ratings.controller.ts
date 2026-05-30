import {
  Controller, Get, Post, Param, Body,
} from "@nestjs/common";
import { PlaceRatingsService } from "./place-ratings.service";
import { UpsertPlaceRatingDto } from "./dto/upsert-place-rating.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { User } from "../users/user.entity";

@Controller("place-ratings")
export class PlaceRatingsController {
  constructor(private readonly placeRatingsService: PlaceRatingsService) {}

  @Public()
  @Get(":kind/:placeId")
  getSummary(@Param("kind") kind: string, @Param("placeId") placeId: string) {
    return this.placeRatingsService.getSummary(kind, placeId);
  }

  @Post(":kind/:placeId")
  upsert(
    @Param("kind") kind: string,
    @Param("placeId") placeId: string,
    @Body() dto: UpsertPlaceRatingDto,
    @CurrentUser() user: User,
  ) {
    return this.placeRatingsService.upsert(kind, placeId, user.user_id, dto.rating);
  }
}
