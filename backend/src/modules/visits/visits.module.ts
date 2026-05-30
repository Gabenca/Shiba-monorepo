import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CafeVisit } from "./cafe-visit.entity";
import { ParkVisit } from "./park-visit.entity";
import { GroomerVisit } from "./groomer-visit.entity";
import { Cafe } from "../places/cafe.entity";
import { Park } from "../places/park.entity";
import { Groomer } from "../places/groomer.entity";
import { Siba } from "../sibas/siba.entity";
import { User } from "../users/user.entity";
import { VisitsService } from "./visits.service";
import { VisitsController } from "./visits.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CafeVisit,
      ParkVisit,
      GroomerVisit,
      Cafe,
      Park,
      Groomer,
      Siba,
      User,
    ]),
  ],
  controllers: [VisitsController],
  providers: [VisitsService],
  exports: [VisitsService],
})
export class VisitsModule {}
