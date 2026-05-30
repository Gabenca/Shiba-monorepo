import { Controller, Get, Post, Body } from "@nestjs/common";
import { HazardsService } from "./hazards.service";
import { CreateHazardDto } from "./dto/create-hazard.dto";
import { Public } from "../../common/decorators/public.decorator";

@Controller("hazards")
export class HazardsController {
  constructor(private readonly hazardsService: HazardsService) {}

  @Public()
  @Get()
  getActive() {
    return this.hazardsService.getActive();
  }

  @Post()
  create(@Body() dto: CreateHazardDto) {
    return this.hazardsService.create(dto.kind, dto.lat, dto.lon, dto.expiresAt);
  }
}
