import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
} from "@nestjs/common";
import { CommunitiesService } from "./communities.service";
import { CreateCommunityDto } from "./dto/create-community.dto";
import { UpdateCommunityDto } from "./dto/update-community.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("communities")
export class CommunitiesController {
  constructor(
    private readonly communitiesService: CommunitiesService,
  ) {}

  @Get()
  getAll() {
    return this.communitiesService.getAll();
  }

  @Get(":id")
  getById(@Param("id") id: string) {
    return this.communitiesService.getById(id);
  }

  @Post()
  create(@Body() dto: CreateCommunityDto, @CurrentUser() user: User) {
    return this.communitiesService.create(dto, user.user_id);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() dto: UpdateCommunityDto,
    @CurrentUser() user: User,
  ) {
    return this.communitiesService.update(id, dto, user.user_id);
  }

  @Delete(":id")
  delete(@Param("id") id: string, @CurrentUser() user: User) {
    return this.communitiesService.delete(id, user.user_id);
  }

  @Post("membership")
  assignMembership(
    @CurrentUser() user: User,
    @Body("communityId") communityId: string,
  ) {
    return this.communitiesService.assignUserToCommunity(
      user.user_id,
      communityId,
    );
  }

  @Get("members/:communityId")
  getMembers(@Param("communityId") communityId: string) {
    return this.communitiesService.getMembers(communityId);
  }

  @Get("my/membership")
  getMyMembership(@CurrentUser() user: User) {
    return this.communitiesService.getUserCommunity(user.user_id);
  }

  @Get(":id/sibas")
  getCommunitySibas(@Param("id") id: string) {
    return this.communitiesService.getCommunitySibas(id);
  }

  @Delete("membership/clear")
  clearMembership(@CurrentUser() user: User) {
    return this.communitiesService.clearUserCommunity(user.user_id);
  }
}
