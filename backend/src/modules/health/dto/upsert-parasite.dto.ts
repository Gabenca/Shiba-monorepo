import { IsOptional, IsString, IsNumber } from "class-validator";

export class UpsertParasiteDto {
  @IsOptional()
  @IsString()
  drug_name?: string;

  @IsOptional()
  @IsString()
  custom_drug_name?: string;

  @IsOptional()
  @IsString()
  taken_at?: string;

  @IsOptional()
  @IsNumber()
  cycle_days?: number;
}
