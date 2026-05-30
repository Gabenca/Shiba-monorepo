import { IsArray, IsString } from "class-validator";

export class UpdateAcademyDto {
  @IsArray()
  @IsString({ each: true })
  learnedSkillIds!: string[];
}
