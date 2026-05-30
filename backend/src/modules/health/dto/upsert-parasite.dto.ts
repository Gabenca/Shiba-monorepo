import { IsOptional, IsString, IsNumber } from "class-validator";

export class UpsertParasiteDto {
  @IsOptional()
  @IsString()
  drugName?: string;

  @IsOptional()
  @IsString()
  customDrugName?: string;

  @IsOptional()
  @IsString()
  takenAt?: string;

  @IsOptional()
  @IsNumber()
  cycleDays?: number;
}
