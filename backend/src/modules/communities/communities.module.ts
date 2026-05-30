import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Community } from "./community.entity";
import { CommunityMembership } from "./community-membership.entity";
import { User } from "../users/user.entity";
import { Siba } from "../sibas/siba.entity";
import { CommunitiesService } from "./communities.service";
import { CommunitiesController } from "./communities.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Community, CommunityMembership, User, Siba])],
  controllers: [CommunitiesController],
  providers: [CommunitiesService],
  exports: [CommunitiesService],
})
export class CommunitiesModule {}
