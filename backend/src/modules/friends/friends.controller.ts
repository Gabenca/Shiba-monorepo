import {
  Controller,
  Post,
  Get,
  Param,
  Body,
} from "@nestjs/common";
import { FriendsService } from "./friends.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("friends")
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Post("subscribe")
  subscribe(
    @CurrentUser() user: User,
    @Body("friendUserId") friendUserId: string,
  ) {
    return this.friendsService.subscribe(user.user_id, friendUserId);
  }

  @Post("unsubscribe")
  unsubscribe(
    @CurrentUser() user: User,
    @Body("friendUserId") friendUserId: string,
  ) {
    return this.friendsService.unsubscribe(user.user_id, friendUserId);
  }

  @Get("followers/:userId")
  getFollowers(@Param("userId") userId: string) {
    return this.friendsService.getFollowers(userId);
  }

  @Get("followings/:userId")
  getFollowings(@Param("userId") userId: string) {
    return this.friendsService.getFollowings(userId);
  }

  @Get("counts/:userId")
  getCounts(@Param("userId") userId: string) {
    return this.friendsService.getCounts(userId);
  }

  @Get("check/:targetUserId")
  checkFollowing(@CurrentUser() user: User, @Param("targetUserId") targetUserId: string) {
    return this.friendsService.isFollowing(user.user_id, targetUserId);
  }
}
