import {
  Controller, Get, Post, Delete, Param, Query,
} from "@nestjs/common";
import { LikesService } from "./likes.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("likes")
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Post(":itemId")
  like(@Param("itemId") itemId: string, @CurrentUser() user: User) {
    return this.likesService.like(itemId, user.user_id);
  }

  @Delete(":itemId")
  unlike(@Param("itemId") itemId: string, @CurrentUser() user: User) {
    return this.likesService.unlike(itemId, user.user_id);
  }

  @Get(":itemId")
  getLikes(@Param("itemId") itemId: string) {
    return this.likesService.getLikes([itemId]);
  }

  @Get("many")
  getCounts(@Query("ids") ids: string) {
    const idList = ids.split(",").map((s) => s.trim()).filter(Boolean);
    return this.likesService.getLikeCounts(idList);
  }
}
