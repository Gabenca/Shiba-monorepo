import {
  Controller,
  Post,
  Get,
  Param,
  Body,
} from "@nestjs/common";
import { VisitsService } from "./visits.service";
import { PlaceKind } from "../places/places.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("visits")
export class VisitsController {
  constructor(private readonly visitsService: VisitsService) {}

  @Post(":kind")
  visit(
    @Param("kind") kind: PlaceKind,
    @Body("placeId") placeId: string,
    @Body("sibaId") sibaId: string,
    @CurrentUser() user: User,
  ) {
    return this.visitsService.visit(kind, placeId, sibaId, user.user_id);
  }

  @Get(":kind/:placeId")
  getVisits(
    @Param("kind") kind: PlaceKind,
    @Param("placeId") placeId: string,
  ) {
    return this.visitsService.getVisits(kind, placeId);
  }
}
