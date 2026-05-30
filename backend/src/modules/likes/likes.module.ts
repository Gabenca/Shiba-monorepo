import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { NewsLike } from "./news-like.entity";
import { LikesService } from "./likes.service";
import { LikesController } from "./likes.controller";

@Module({
  imports: [TypeOrmModule.forFeature([NewsLike])],
  controllers: [LikesController],
  providers: [LikesService],
  exports: [LikesService],
})
export class LikesModule {}
