import { IsOptional, IsString } from "class-validator";

export class UpsertVaccinationDto {
  @IsOptional()
  @IsString()
  rabies_last_shot?: string;

  @IsOptional()
  @IsString()
  complex_last_shot?: string;
}
