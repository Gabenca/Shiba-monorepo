import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Friend } from "../friends/friend.entity";
import { ExpertPost } from "../expert-posts/expert-post.entity";
import { CafeVisit } from "../visits/cafe-visit.entity";
import { ParkVisit } from "../visits/park-visit.entity";
import { GroomerVisit } from "../visits/groomer-visit.entity";
import { Cafe } from "../places/cafe.entity";
import { Park } from "../places/park.entity";
import { Groomer } from "../places/groomer.entity";
import { AcademyProgress } from "../academy/academy-progress.entity";
import { SibaPublication } from "../publications/siba-publication.entity";
import { Siba } from "../sibas/siba.entity";
import { NewsFeedService } from "./news-feed.service";
import { NewsFeedController } from "./news-feed.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Friend,
      ExpertPost,
      CafeVisit,
      ParkVisit,
      GroomerVisit,
      Cafe,
      Park,
      Groomer,
      AcademyProgress,
      SibaPublication,
      Siba,
    ]),
  ],
  controllers: [NewsFeedController],
  providers: [NewsFeedService],
  exports: [NewsFeedService],
})
export class NewsFeedModule {}
