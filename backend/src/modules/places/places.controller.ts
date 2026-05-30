import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
} from "@nestjs/common";
import { PlacesService, PlaceKind } from "./places.service";
import { CreatePlaceDto } from "./dto/create-place.dto";
import { UpdatePlaceDto } from "./dto/update-place.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("places")
export class PlacesController {
  constructor(private readonly placesService: PlacesService) {}

  @Get(":kind")
  getAll(@Param("kind") kind: PlaceKind) {
    return this.placesService.getAll(kind);
  }

  @Get(":kind/:id")
  getById(@Param("kind") kind: PlaceKind, @Param("id") id: string) {
    return this.placesService.getById(kind, id);
  }

  @Post(":kind")
  create(
    @Param("kind") kind: PlaceKind,
    @Body() dto: CreatePlaceDto,
    @CurrentUser() user: User,
  ) {
    return this.placesService.create(kind, dto, user.user_id);
  }

  @Patch(":kind/:id")
  update(
    @Param("kind") kind: PlaceKind,
    @Param("id") id: string,
    @Body() dto: UpdatePlaceDto,
  ) {
    return this.placesService.update(kind, id, dto);
  }
}
