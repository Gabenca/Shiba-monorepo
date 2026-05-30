import { Module } from "@nestjs/common";
import { ExpertPostsService } from "./expert-posts.service";
import { ExpertPostsController } from "./expert-posts.controller";

@Module({
  controllers: [ExpertPostsController],
  providers: [ExpertPostsService],
  exports: [ExpertPostsService],
})
export class ExpertPostsModule {}
