import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { User } from "../modules/users/user.entity";
import { Siba } from "../modules/sibas/siba.entity";
import { Cafe } from "../modules/places/cafe.entity";
import { Park } from "../modules/places/park.entity";
import { Groomer } from "../modules/places/groomer.entity";
import { CafeVisit } from "../modules/visits/cafe-visit.entity";
import { ParkVisit } from "../modules/visits/park-visit.entity";
import { GroomerVisit } from "../modules/visits/groomer-visit.entity";
import { Friend } from "../modules/friends/friend.entity";
import { Community } from "../modules/communities/community.entity";
import { CommunityMembership } from "../modules/communities/community-membership.entity";
import { SibaPublication } from "../modules/publications/siba-publication.entity";
import { NewsLike } from "../modules/likes/news-like.entity";
import { ExpertPost } from "../modules/expert-posts/expert-post.entity";
import { AcademyProgress } from "../modules/academy/academy-progress.entity";
import { HealthWeight } from "../modules/health/health-weight.entity";
import { HealthVaccination } from "../modules/health/health-vaccination.entity";
import { HealthTreatment } from "../modules/health/health-treatment.entity";
import { HealthParasite } from "../modules/health/health-parasite.entity";
import { HealthFirstAid } from "../modules/health/health-first-aid.entity";
import { HealthMedicalId } from "../modules/health/health-medical-id.entity";
import { Kennel } from "../modules/kennels/kennel.entity";
import { SibaKennel } from "../modules/kennels/siba-kennel.entity";
import { Hazard } from "../modules/hazards/hazard.entity";
import { PlaceRating } from "../modules/place-ratings/place-rating.entity";
import { Event } from "../modules/events/event.entity";
import { EventParticipant } from "../modules/events/event-participant.entity";
import { Referral } from "../modules/referrals/referral.entity";
import { RefreshToken } from "../modules/auth/refresh-token.entity";

export const databaseConfig: TypeOrmModuleOptions = {
  type: "postgres",
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? "postgres",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE ?? "shiba_map",
  entities: [
    User,
    Siba,
    Cafe,
    Park,
    Groomer,
    CafeVisit,
    ParkVisit,
    GroomerVisit,
    Friend,
    Community,
    CommunityMembership,
    SibaPublication,
    NewsLike,
    ExpertPost,
    AcademyProgress,
    HealthWeight,
    HealthVaccination,
    HealthTreatment,
    HealthParasite,
    HealthFirstAid,
    HealthMedicalId,
    Kennel,
    SibaKennel,
    Hazard,
    PlaceRating,
    Event,
    EventParticipant,
    Referral,
    RefreshToken,
  ],
  synchronize: process.env.NODE_ENV !== "production",
  extra: {
    pool: {
      max: 20,
      min: 2,
      idleTimeoutMillis: 30000,
      acquireTimeoutMillis: 30000,
    },
  },
};
