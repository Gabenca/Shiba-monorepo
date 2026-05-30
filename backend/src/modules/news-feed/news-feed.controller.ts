import { Controller, Get, Query } from "@nestjs/common";
import { NewsFeedService } from "./news-feed.service";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("feed")
export class NewsFeedController {
  constructor(private readonly newsFeedService: NewsFeedService) {}

  @Get()
  getFeed(
    @CurrentUser() user: User,
    @Query("limit") limit?: string,
    @Query("offset") offset?: string,
  ) {
    return this.newsFeedService.getFeed(
      user.user_id,
      limit ? parseInt(limit, 10) : 20,
      offset ? parseInt(offset, 10) : 0,
    );
  }
}
