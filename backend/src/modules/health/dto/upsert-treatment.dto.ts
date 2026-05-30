import { IsOptional, IsString } from "class-validator";

export class UpsertTreatmentDto {
  @IsOptional()
  @IsString()
  ticks_last_treatment?: string;

  @IsOptional()
  @IsString()
  worms_last_treatment?: string;
}
