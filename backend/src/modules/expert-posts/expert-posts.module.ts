import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ExpertPost } from "./expert-post.entity";
import { User } from "../users/user.entity";
import { ExpertPostsService } from "./expert-posts.service";
import { ExpertPostsController } from "./expert-posts.controller";

@Module({
  imports: [TypeOrmModule.forFeature([ExpertPost, User])],
  controllers: [ExpertPostsController],
  providers: [ExpertPostsService],
  exports: [ExpertPostsService],
})
export class ExpertPostsModule {}
