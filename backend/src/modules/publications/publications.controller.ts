import {
  Controller, Get, Post, Delete, Param, Body, Query,
} from "@nestjs/common";
import { PublicationsService } from "./publications.service";
import { CreatePublicationDto } from "./dto/create-publication.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("publications")
export class PublicationsController {
  constructor(private readonly publicationsService: PublicationsService) {}

  @Post()
  create(@Body() dto: CreatePublicationDto, @CurrentUser() user: User) {
    return this.publicationsService.create(dto.sibaId, user.user_id, dto.imageUrl);
  }

  @Get("siba/:sibaId")
  getBySibaId(@Param("sibaId") sibaId: string) {
    return this.publicationsService.getBySibaId(sibaId);
  }

  @Get("recent")
  getRecent(
    @Query("limit") limit?: string,
    @Query("sibaId") sibaId?: string,
    @Query("hours") hours?: string,
  ) {
    return this.publicationsService.getRecent(
      limit ? Number(limit) : undefined,
      sibaId,
      hours ? Number(hours) : undefined,
    );
  }

  @Delete(":id")
  delete(@Param("id") id: string, @CurrentUser() user: User) {
    return this.publicationsService.delete(id, user.user_id);
  }
}
