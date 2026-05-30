import { IsOptional, IsString, IsArray } from "class-validator";

export class UpsertMedicalIdDto {
  @IsOptional()
  @IsString()
  chip_number?: string;

  @IsOptional()
  @IsString()
  blood_type?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  allergies?: string[];
}
