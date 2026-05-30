import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "./user.entity";
import { Siba } from "../sibas/siba.entity";
import { Friend } from "../friends/friend.entity";
import { CommunityMembership } from "../communities/community-membership.entity";
import { SibaPublication } from "../publications/siba-publication.entity";
import { ExpertPost } from "../expert-posts/expert-post.entity";
import { NewsLike } from "../likes/news-like.entity";
import { Referral } from "../referrals/referral.entity";
import { UsersService } from "./users.service";
import { UsersController } from "./users.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User, Siba, Friend, CommunityMembership,
      SibaPublication, ExpertPost, NewsLike, Referral,
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
