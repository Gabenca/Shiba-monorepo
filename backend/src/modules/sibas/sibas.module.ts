import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Siba } from "./siba.entity";
import { User } from "../users/user.entity";
import { SibasService } from "./sibas.service";
import { SibasController } from "./sibas.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Siba, User])],
  controllers: [SibasController],
  providers: [SibasService],
  exports: [SibasService],
})
export class SibasModule {}
