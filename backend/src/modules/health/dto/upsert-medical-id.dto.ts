import { IsOptional, IsArray, IsString } from "class-validator";

export class UpsertMedicalIdDto {
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  note?: string;
}
