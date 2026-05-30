import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Cafe } from "./cafe.entity";
import { Park } from "./park.entity";
import { Groomer } from "./groomer.entity";
import { PlacesService } from "./places.service";
import { PlacesController } from "./places.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Cafe, Park, Groomer])],
  controllers: [PlacesController],
  providers: [PlacesService],
  exports: [PlacesService],
})
export class PlacesModule {}
