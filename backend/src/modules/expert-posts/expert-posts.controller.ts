import {
  Controller, Get, Post, Param, Body, Query,
} from "@nestjs/common";
import { ExpertPostsService } from "./expert-posts.service";
import { CreateExpertPostDto } from "./dto/create-expert-post.dto";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { User } from "../users/user.entity";

@Controller("expert-posts")
export class ExpertPostsController {
  constructor(private readonly expertPostsService: ExpertPostsService) {}

  @Post()
  create(@Body() dto: CreateExpertPostDto, @CurrentUser() user: User) {
    return this.expertPostsService.create(user.user_id, dto.body);
  }

  @Get()
  getAll(@Query("limit") limit?: string, @Query("offset") offset?: string) {
    return this.expertPostsService.getAll(
      limit ? Number(limit) : undefined,
      offset ? Number(offset) : undefined,
    );
  }

  @Get("author/:userId")
  getByAuthor(@Param("userId") userId: string) {
    return this.expertPostsService.getByAuthor(userId);
  }
}
