import { IsOptional, IsString } from "class-validator";

export class UpsertTreatmentDto {
  @IsOptional()
  @IsString()
  ticksLastTreatment?: string;

  @IsOptional()
  @IsString()
  wormsLastTreatment?: string;
}
