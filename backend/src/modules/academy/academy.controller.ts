import {
  Controller, Get, Patch, Param, Body,
} from "@nestjs/common";
import { AcademyService } from "./academy.service";
import { UpdateAcademyDto } from "./dto/update-academy.dto";

@Controller("academy")
export class AcademyController {
  constructor(private readonly academyService: AcademyService) {}

  @Get(":sibaId")
  getProgress(@Param("sibaId") sibaId: string) {
    return this.academyService.getProgress(sibaId);
  }

  @Patch(":sibaId")
  updateProgress(@Param("sibaId") sibaId: string, @Body() dto: UpdateAcademyDto) {
    return this.academyService.updateProgress(sibaId, dto.learnedSkillIds);
  }
}
