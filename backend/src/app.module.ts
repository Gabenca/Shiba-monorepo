import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ServeStaticModule } from "@nestjs/serve-static";
import { ThrottlerModule } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { join } from "path";
import { databaseConfig } from "./config/database.config";
import { JwtAuthGuard } from "./modules/auth/jwt-auth.guard";
import { ThrottlerBehindProxyGuard } from "./common/guards/throttler-behind-proxy.guard";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { SibasModule } from "./modules/sibas/sibas.module";
import { FriendsModule } from "./modules/friends/friends.module";
import { CommunitiesModule } from "./modules/communities/communities.module";
import { PlacesModule } from "./modules/places/places.module";
import { VisitsModule } from "./modules/visits/visits.module";
import { PublicationsModule } from "./modules/publications/publications.module";
import { LikesModule } from "./modules/likes/likes.module";
import { ExpertPostsModule } from "./modules/expert-posts/expert-posts.module";
import { AcademyModule } from "./modules/academy/academy.module";
import { HealthModule } from "./modules/health/health.module";
import { KennelsModule } from "./modules/kennels/kennels.module";
import { HazardsModule } from "./modules/hazards/hazards.module";
import { PlaceRatingsModule } from "./modules/place-ratings/place-ratings.module";
import { EventsModule } from "./modules/events/events.module";
import { ReferralsModule } from "./modules/referrals/referrals.module";
import { NewsFeedModule } from "./modules/news-feed/news-feed.module";
import { UploadModule } from "./modules/upload/upload.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    TypeOrmModule.forRoot(databaseConfig),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, "..", "uploads"),
      serveRoot: "/uploads",
      serveStaticOptions: { index: false },
    }),
    AuthModule,
    UsersModule,
    SibasModule,
    FriendsModule,
    CommunitiesModule,
    PlacesModule,
    VisitsModule,
    PublicationsModule,
    LikesModule,
    ExpertPostsModule,
    AcademyModule,
    HealthModule,
    KennelsModule,
    HazardsModule,
    PlaceRatingsModule,
    EventsModule,
    ReferralsModule,
    NewsFeedModule,
    UploadModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerBehindProxyGuard,
    },
  ],
})
export class AppModule {}
