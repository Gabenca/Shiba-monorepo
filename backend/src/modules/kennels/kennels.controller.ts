import {
  Controller, Get, Post, Patch, Delete, Param, Body, Query,
} from "@nestjs/common";
import { KennelsService } from "./kennels.service";
import { CreateKennelDto } from "./dto/create-kennel.dto";
import { UpdateKennelDto } from "./dto/update-kennel.dto";
import { LinkSibaDto } from "./dto/link-siba.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("kennels")
export class KennelsController {
  constructor(private readonly kennelsService: KennelsService) {}

  @Get("my")
  getMy(@CurrentUser() user: User) {
    return this.kennelsService.getByCreator(user.user_id);
  }

  @Post()
  create(@Body() dto: CreateKennelDto, @CurrentUser() user: User) {
    return this.kennelsService.create(dto, user.user_id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() dto: UpdateKennelDto, @CurrentUser() user: User) {
    return this.kennelsService.update(id, dto, user.user_id);
  }

  @Get("search")
  search(@Query("q") q: string, @Query("limit") limit?: string) {
    return this.kennelsService.search(q, limit ? Number(limit) : undefined);
  }

  @Get(":id/sibas")
  getSibas(@Param("id") id: string) {
    return this.kennelsService.getSibasByKennel(id);
  }

  @Get("siba/:sibaId")
  getKennelForSiba(@Param("sibaId") sibaId: string) {
    return this.kennelsService.getKennelForSiba(sibaId);
  }

  @Post("link")
  linkSiba(@Body() dto: LinkSibaDto) {
    return this.kennelsService.linkSibaToKennel(dto.sibaId, dto.kennelId);
  }

  @Delete("link/:sibaId")
  unlinkSiba(@Param("sibaId") sibaId: string) {
    return this.kennelsService.unlinkSiba(sibaId);
  }
}
